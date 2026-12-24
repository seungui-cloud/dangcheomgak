package com.dangcheomgak.app

import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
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

/**
 * 이벤트 페이지를 열고, 버튼을 누르면 내 정보를 채운다. 동의와 제출은 사용자가 직접 한다.
 * 사이트의 '직접 응모하기'로 열었으면, 페이지에 접수 안내가 보일 때 그 사람의 기록을 응모함으로 옮긴다.
 */
class EventActivity : ComponentActivity() {
    private lateinit var views: EventPageBinding
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    /** 채울 사람의 정보: 나 또는 함께 응모할 사람 */
    private var person: JSONObject? = null
    /** 직접 응모로 연 이벤트의 기록 열쇠(이벤트 id, 다른 사람이면 :사람 id)와 접수 안내 문구 */
    private var manualKey: String? = null
    private var doneMarkers = JSONArray()
    /** 접수 안내가 아직 안 보인 적이 있는지. 처음부터 그 문구가 있는 페이지를 접수로 잘못 보지 않게 한다. */
    private var sawNotDone = false
    private val poll = Handler(Looper.getMainLooper())
    private val watch = Runnable { checkSubmitted() }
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
        readManualApply(start, personId)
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
        if (manualKey != null) poll.postDelayed(watch, CHECK_EVERY_MS)
    }

    override fun onDestroy() {
        poll.removeCallbacks(watch)
        super.onDestroy()
    }

    /**
     * 사이트가 남긴 직접 응모 표시를 확인한다. 방금(2분 안) 이 주소를 이 사람으로 연 것일 때만 쓴다.
     * 다른 페이지가 이 표시를 만들 수 없도록 모양도 확인한다.
     */
    private fun readManualApply(start: Uri, personId: String) {
        val manual = intent.getStringExtra(EXTRA_MANUAL)?.let { runCatching { JSONObject(it) }.getOrNull() } ?: return
        val key = manual.optString("key")
        val url = manual.optString("url").toUri()
        val fresh = System.currentTimeMillis() - manual.optLong("at") in 0..MANUAL_FRESH_MS
        val samePage = url.host == start.host && url.path?.trimEnd('/') == start.path?.trimEnd('/')
        if (!key.matches(KEY) || key.substringAfter(':', ME) != personId || !fresh || !samePage) return
        val markers = manual.optJSONArray("done") ?: JSONArray()
        for (i in 0 until minOf(markers.length(), 5)) {
            val marker = markers.optJSONObject(i) ?: continue
            val selector = marker.optString("selector")
            val text = marker.optString("text")
            if (selector.isNotBlank() && selector.length <= 200 && text.isNotBlank() && text.length <= 200) {
                doneMarkers.put(JSONObject().put("selector", selector).put("text", text))
            }
        }
        manualKey = key
    }

    /** 페이지에 접수 안내가 보이는지 본다. 구글 폼은 응답 기록 화면(/formResponse)으로 넘어가면 접수된 것이다. */
    private fun checkSubmitted() {
        val key = manualKey ?: return
        if (isDestroyed) return
        val script = """
            (() => {
              const clean = (t) => (t || "").replace(/\s+/g, " ").trim();
              const google = location.hostname === "docs.google.com" && /\/formResponse$/.test(location.pathname);
              const hit = google || $doneMarkers.some(({ selector, text }) => {
                try {
                  return [...document.querySelectorAll(selector)].some((el) => el.getClientRects().length > 0 && clean(el.innerText).includes(text));
                } catch { return false; }
              });
              const visible = clean(document.body && document.body.innerText);
              const rejected = ["제출에 실패하였습니다", "설문 상태가 변경되어"].some((t) => visible.includes(t));
              return hit && !rejected;
            })()
        """.trimIndent()
        views.web.evaluateJavascript(script) { result ->
            if (isDestroyed || manualKey == null) return@evaluateJavascript
            if (result == "true" && sawNotDone) {
                val store = Store(this)
                store.markSubmitted(key)
                store.addApplied(key)
                manualKey = null
                views.status.setText(R.string.manual_marked)
                Toast.makeText(this, R.string.manual_marked, Toast.LENGTH_LONG).show()
                return@evaluateJavascript
            }
            if (result != "true") sawNotDone = true
            poll.postDelayed(watch, CHECK_EVERY_MS)
        }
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

    companion object {
        /** 사이트의 '직접 응모하기'가 남긴 표시(JSON) */
        const val EXTRA_MANUAL = "manual"
        private const val CHECK_EVERY_MS = 1500L
        private const val MANUAL_FRESH_MS = 120_000L
        private val KEY = Regex("[a-z0-9][a-z0-9-]{2,99}(:[A-Za-z0-9_-]{1,64})?")
        private val SAMPLE = JSONObject(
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
                "youtube" to "@channel",
            ),
        )
    }
}
