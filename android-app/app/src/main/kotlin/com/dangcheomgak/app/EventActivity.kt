package com.dangcheomgak.app

import android.net.Uri
import android.os.Bundle
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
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
    }

    private fun fill() {
        val saved = intent.getStringExtra(MainActivity.EXTRA_PROFILE)?.let(::JSONObject)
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
