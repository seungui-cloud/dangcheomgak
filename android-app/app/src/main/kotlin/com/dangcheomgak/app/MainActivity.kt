package com.dangcheomgak.app

import android.Manifest
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.net.toUri
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.dangcheomgak.app.databinding.ActivityMainBinding
import com.kakao.sdk.auth.TokenManagerProvider
import com.kakao.sdk.common.KakaoSdk
import com.kakao.sdk.common.model.ClientError
import com.kakao.sdk.common.model.ClientErrorCause
import com.kakao.sdk.user.UserApiClient
import org.json.JSONArray
import org.json.JSONObject

/** 당첨각 사이트를 보여 주고, 이벤트 페이지와 자동 응모 화면을 연다. */
class MainActivity : ComponentActivity() {
    private lateinit var views: ActivityMainBinding
    private lateinit var store: Store
    private val askNotification = registerForActivityResult(ActivityResultContracts.RequestPermission()) {}

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = Store(this)
        views = ActivityMainBinding.inflate(layoutInflater)
        setContentView(views.root)
        views.root.avoidSystemBars()

        val supported = WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) &&
            WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        if (!supported) {
            showProblem(getString(R.string.webview_old))
            views.retry.setOnClickListener { recreate() }
            return
        }

        if (BuildConfig.KAKAO_NATIVE_KEY.isNotEmpty()) KakaoSdk.init(applicationContext, BuildConfig.KAKAO_NATIVE_KEY)

        val web = views.web
        web.setUp()
        web.settings.userAgentString += " DangcheomgakApp/${BuildConfig.VERSION_NAME}"
        web.webChromeClient = WebChromeClient()
        web.webViewClient = SiteClient()
        // 앱 기능은 당첨각 사이트에만 열어 둔다.
        WebViewCompat.addWebMessageListener(web, "DangcheomgakApp", setOf(siteOrigin)) { _, message, _, isMainFrame, _ ->
            if (isMainFrame) onSiteMessage(JSONObject(message.data.orEmpty()))
        }
        WebViewCompat.addDocumentStartJavaScript(web, readAsset("site-bridge.js"), setOf(siteOrigin))

        views.retry.setOnClickListener {
            views.problem.visibility = View.GONE
            web.reload()
        }
        onBackPressedDispatcher.addCallback(this) {
            if (web.canGoBack()) web.goBack() else finish()
        }
        web.loadUrl(BuildConfig.SITE_URL)

        NewEventsWorker.schedule(this)
        if (Build.VERSION.SDK_INT >= 33 && !store.askedNotification) {
            store.askedNotification = true
            askNotification.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    override fun onResume() {
        super.onResume()
        reportApplied()
    }

    override fun onPause() {
        super.onPause()
        CookieManager.getInstance().flush()
    }

    private fun onSiteMessage(message: JSONObject) {
        when (message.optString("type")) {
            "ready" -> reportApplied()
            "apply" -> withProfile { profile ->
                startActivity(
                    Intent(this, ApplyActivity::class.java)
                        .putExtra(ApplyActivity.EVENT_ID, message.getString("id"))
                        .putExtra(EXTRA_PROFILE, profile),
                )
            }
        }
    }

    /** 사이트가 이 휴대폰에 저장해 둔 내 정보를 읽는다. 앱은 따로 보관하지 않는다. */
    private fun withProfile(use: (String?) -> Unit) {
        if (views.web.url?.toUri()?.origin != siteOrigin) return use(null)
        views.web.evaluateJavascript("localStorage.getItem('dangcheomgak.profile')") { raw ->
            use(JSONArray("[$raw]").opt(0) as? String)
        }
    }

    /** 자동 응모로 접수된 이벤트를 응모함에 옮긴다. 사이트가 받았다고 답한 것만 지운다. */
    private fun reportApplied() {
        if (views.web.url?.toUri()?.origin != siteOrigin) return
        for (id in store.applied) {
            val event = "new CustomEvent('dangcheomgak:applied', { detail: ${JSONObject.quote(id)}, cancelable: true })"
            views.web.evaluateJavascript("window.dispatchEvent($event)") { unhandled ->
                if (unhandled == "false") store.removeApplied(id)
            }
        }
    }

    /**
     * 앱 화면 안의 웹페이지에서는 카카오가 카카오톡 로그인을 열어 주지 않는다.
     * 카카오톡이 있으면 앱이 직접 카카오톡으로 로그인하고, 받은 토큰을 사이트에 넘겨 로그인시킨다.
     * 토큰은 사이트가 회원번호를 확인하는 데만 쓰고, 앱에도 남기지 않는다.
     */
    private fun loginWithKakaoTalk(webLogin: Uri): Boolean {
        if (BuildConfig.KAKAO_NATIVE_KEY.isEmpty() || !UserApiClient.instance.isKakaoTalkLoginAvailable(this)) return false
        UserApiClient.instance.loginWithKakaoTalk(this) { token, error ->
            when {
                token != null -> {
                    TokenManagerProvider.instance.manager.clear()
                    if (views.web.url?.toUri()?.origin != siteOrigin) return@loginWithKakaoTalk
                    val script = """
                        fetch('/api/auth/kakao/app', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ accessToken: ${JSONObject.quote(token.accessToken)} }),
                        }).then((r) => r.ok, () => false).then((ok) => {
                          const hash = ok ? 'login' : 'failed';
                          if (location.pathname === '/account') { location.hash = hash; location.reload(); }
                          else location.href = '/account#' + hash;
                        });
                    """.trimIndent()
                    views.web.evaluateJavascript(script, null)
                }
                error is ClientError && error.reason == ClientErrorCause.Cancelled -> Unit
                // 카카오톡 로그인이 안 되면 웹 로그인 화면으로 넘어간다.
                else -> views.web.loadUrl(webLogin.toString())
            }
        }
        return true
    }

    private fun showProblem(text: String) {
        views.problemText.text = text
        views.problem.visibility = View.VISIBLE
    }

    private inner class SiteClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val uri = request.url
            if (request.isForMainFrame && uri.origin == siteOrigin && uri.path == "/api/auth/kakao" && loginWithKakaoTalk(uri)) {
                return true
            }
            val staysHere = !request.isForMainFrame || uri.origin == siteOrigin || isKakaoLogin(uri)
            if (staysHere && uri.scheme in listOf("http", "https")) return false
            if (canOpenInApp(uri)) {
                withProfile { profile ->
                    startActivity(
                        Intent(this@MainActivity, EventActivity::class.java).setData(uri).putExtra(EXTRA_PROFILE, profile),
                    )
                }
            } else {
                openOutside(uri)
            }
            return true
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) showProblem(getString(R.string.offline))
        }
    }

    companion object {
        const val EXTRA_PROFILE = "profile"

        private fun isKakaoLogin(uri: Uri) =
            uri.scheme == "https" && uri.host in listOf("kauth.kakao.com", "accounts.kakao.com")
    }
}
