package com.dangcheomgak.app

import android.net.Uri
import android.os.Bundle
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.net.toUri
import com.dangcheomgak.app.databinding.EventPageBinding
import org.json.JSONArray
import org.json.JSONObject

/** 이벤트 페이지를 열고, 버튼을 누르면 내 정보를 채운다. 동의와 제출은 사용자가 직접 한다. */
class EventActivity : ComponentActivity() {
    private lateinit var views: EventPageBinding
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    /** 채울 사람의 정보: 나 또는 함께 응모할 사람 */
    private var person: JSONObject? = null
    private val pickFile = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        fileCallback?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data))
        fileCallback = null
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        views = EventPageBinding.inflate(layoutInflater)
        setContentView(views.root)
        views.root.avoidSystemBars()
        val start = intent.data ?: return finish()
        // 메인에서 고른 사람의 정보로 채우고, 그 사람의 로그인 상태로 연다.
        val saved = intent.getStringExtra(MainActivity.EXTRA_PROFILE)?.let(::JSONObject)
        val personId = saved?.optString("person")?.ifEmpty { null } ?: ME
        person = if (personId == ME) saved else saved?.optJSONArray("companions")?.let { list ->
            List(list.length(), list::getJSONObject).find { it.optString("id") == personId }
        }
        if (!views.web.usePersonProfile(personId)) {
            Toast.makeText(this, getString(R.string.check_login, person?.optString("relation").orEmpty()), Toast.LENGTH_LONG).show()
        }

        views.status.setText(R.string.fill_hint)
        views.primary.setText(R.string.fill)
        views.primary.setOnClickListener { fill() }
        views.close.setOnClickListener { finish() }
        views.browser.setOnClickListener { openOutside(views.web.url?.toUri() ?: start) }
        onBackPressedDispatcher.addCallback(this) {
            if (views.web.canGoBack()) views.web.goBack() else finish()
        }

        views.web.setUp()
        views.web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val ownApp = request.isForMainFrame && opensInOwnApp(request.url)
                if (!ownApp && request.url.scheme in listOf("http", "https")) return false
                openOutside(request.url)
                return true
            }

            override fun doUpdateVisitedHistory(view: WebView, url: String, isReload: Boolean) {
                views.host.text = url.toUri().host
            }
        }
        views.web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams,
            ): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                pickFile.launch(params.createIntent())
                return true
            }
        }
        views.web.loadUrl(start.toString())
        showAnswersFor(start)
    }

    private fun fill() {
        val saved = person
        if (saved == null) {
            views.status.setText(R.string.no_profile)
            return
        }
        if (views.web.url?.toUri()?.let(::canOpenInApp) != true) {
            views.status.setText(R.string.nothing_to_fill)
            return
        }
        // 먼저 가짜 값으로 어떤 항목이 필요한지만 알아낸 뒤, 그 항목의 값만 페이지에 넘긴다.
        views.web.runScript("autofill.js", "DangcheomgakAutofill.scan($SAMPLE)") { found ->
            val keys = found?.getJSONArray("keys")?.strings().orEmpty().toMutableSet()
            if ("address" in keys) keys += "addressDetail"
            val needed = JSONObject(saved, keys.toTypedArray())
            views.web.runScript("autofill.js", "DangcheomgakAutofill.fill($needed)") { result ->
                val fields = result?.getJSONArray("fields")?.strings().orEmpty()
                views.status.text =
                    if (fields.isEmpty()) getString(R.string.nothing_to_fill)
                    else getString(R.string.filled, fields.joinToString(", "))
                // 채운 칸에는 빨간 테두리가 있다. 첫 칸이 보이도록 옮긴다.
                views.web.evaluateJavascript(
                    "document.querySelector('[style*=\"outline-offset\"]')?.scrollIntoView({ block: 'center' })", null,
                )
            }
        }
    }

    /** 이 페이지가 정답을 넣는 곳이면 정답 창을 띄운다. 이벤트 목록은 공개 정보라 개인정보를 보내지 않는다. */
    private fun showAnswersFor(page: Uri) = kotlin.concurrent.thread {
        val answers = runCatching { answersFor(fetchEvents(), page) }
            .onFailure { android.util.Log.w(TAG, "정답을 불러오지 못했습니다.", it) }
            .getOrDefault(emptyList())
        runOnUiThread { if (!isDestroyed) views.answers.showAnswers(answers) }
    }

    private fun JSONArray.strings() = List(length(), ::getString)

    private companion object {
        val SAMPLE = JSONObject(
            mapOf(
                "name" to "홍길동",
                "phone" to "01000000000",
                "email" to "a@example.com",
                "birth" to "2000-01-01",
                "gender" to "male",
                "zip" to "00000",
                "address" to "주소",
                "addressDetail" to "상세",
                "instagram" to "id",
            ),
        )
    }
}
