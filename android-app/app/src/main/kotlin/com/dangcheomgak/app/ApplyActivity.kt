package com.dangcheomgak.app

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.webkit.JsResult
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.core.net.toUri
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import com.dangcheomgak.app.databinding.ActivityApplyBinding
import org.json.JSONObject
import kotlin.concurrent.thread

/**
 * 자동 응모. 확인 화면(apply.html)에서 사용자가 내용을 적고 동의하면
 * 이벤트 페이지를 열어 입력하고 제출한 뒤, 접수됐는지 사용자에게 묻는다.
 */
class ApplyActivity : ComponentActivity() {
    private enum class Step { IDLE, OPENING, FILLING, SUBMITTING, ASKING }

    private lateinit var views: ActivityApplyBinding
    private lateinit var store: Store
    private val timer = Handler(Looper.getMainLooper())
    private var event: JSONObject? = null
    private var values = JSONObject()
    private var step = Step.IDLE
    /** 제출할 때 대신 '확인'을 누를 확인 창 문구. 한 번 쓰면 비운다. */
    private var expectedConfirm: String? = null
    private var answer: (value: Any?, error: String?) -> Unit = { _, _ -> }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = Store(this)
        views = ActivityApplyBinding.inflate(layoutInflater)
        setContentView(views.root)
        views.root.avoidSystemBars()
        setUpConfirm()
        setUpEventPage()
        onBackPressedDispatcher.addCallback(this) {
            if (step == Step.IDLE) finish() else stopWatching()
        }
        val id = intent.getStringExtra(EVENT_ID).orEmpty()
        views.confirm.loadUrl("$ASSET_ORIGIN/assets/apply.html#${android.net.Uri.encode(id)}")
    }

    override fun onDestroy() {
        timer.removeCallbacksAndMessages(null)
        super.onDestroy()
    }

    private fun setUpConfirm() {
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        views.confirm.setUp()
        views.confirm.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) =
                loader.shouldInterceptRequest(request.url)

            // 확인 화면은 다른 주소로 이동하지 않는다.
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true
        }
        WebViewCompat.addWebMessageListener(
            views.confirm, "DangcheomgakApp", setOf(ASSET_ORIGIN),
        ) { _, message, _, _, reply -> onConfirmMessage(JSONObject(message.data.orEmpty()), reply) }
    }

    private fun onConfirmMessage(message: JSONObject, reply: JavaScriptReplyProxy) {
        val respond = { value: Any?, error: String? ->
            val response = JSONObject().put("id", message.getInt("id")).put("value", value).put("error", error)
            reply.postMessage(response.toString())
        }
        when (message.getString("type")) {
            "load" -> load(message.getString("eventId"), respond)
            "apply" -> apply(message.getJSONObject("values"), respond)
            "home" -> finish()
        }
    }

    private fun load(eventId: String, respond: (Any?, String?) -> Unit) = thread {
        val result = runCatching { fetchEvents().find { it.getString("id") == eventId } }
        runOnUiThread {
            result.onFailure {
                Log.w(TAG, "이벤트 정보를 읽지 못했습니다.", it)
                respond(null, "이벤트 정보를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.")
            }.onSuccess { found ->
                event = found?.takeIf { canOpenInApp(it.getString("url").toUri()) }
                val profile = intent.getStringExtra(MainActivity.EXTRA_PROFILE)?.let(::JSONObject)
                respond(
                    JSONObject().put("event", event).put("profile", profile)
                        .put("submitted", store.isSubmitted(eventId)),
                    null,
                )
            }
        }
    }

    private fun setUpEventPage() {
        val page = views.page
        page.close.setOnClickListener { stopWatching() }
        page.browser.setOnClickListener { page.web.url?.let { openOutside(it.toUri()) } }
        page.primary.setText(R.string.accepted)
        page.secondary.setText(R.string.not_accepted)
        page.primary.setOnClickListener {
            event?.let { store.addApplied(it.getString("id")) }
            finishWith(true, null)
        }
        page.secondary.setOnClickListener { finishWith(false, null) }

        page.web.setUp()
        page.web.webChromeClient = object : WebChromeClient() {
            override fun onJsConfirm(view: WebView, url: String, message: String, result: JsResult): Boolean {
                // 사용자는 확인 화면에서 이미 응모에 동의했다. 설명서에 적힌 문구의 확인 창 한 번만 대신 누른다.
                if (step != Step.SUBMITTING || message != expectedConfirm) return false
                expectedConfirm = null
                result.confirm()
                return true
            }
        }
        page.web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) =
                request.url.scheme !in listOf("http", "https")

            override fun onPageFinished(view: WebView, url: String) {
                page.host.text = url.toUri().host
                if (url.toUri().origin != event?.getString("url")?.toUri()?.origin) return
                when (step) {
                    Step.OPENING -> fill()
                    Step.SUBMITTING -> askResult()
                    else -> Unit
                }
            }
        }
    }

    private fun apply(newValues: JSONObject, respond: (Any?, String?) -> Unit) {
        val url = event?.getString("url") ?: return respond(null, "이벤트 정보를 다시 불러와 주세요.")
        if (step != Step.IDLE) return respond(null, "이미 응모하고 있어요.")
        answer = respond
        values = newValues
        step = Step.OPENING
        views.page.status.setText(R.string.working)
        views.page.primary.visibility = View.GONE
        views.page.secondary.visibility = View.GONE
        views.page.root.visibility = View.VISIBLE
        failAfter(30_000, "이벤트 페이지가 열리지 않았어요. 제출하지 않았어요.")
        views.page.web.loadUrl(url)
    }

    private fun recipe() = event!!.getJSONObject("auto").getJSONObject("recipe")

    private fun fill() {
        step = Step.FILLING
        views.page.web.runScript("recipe-runner.js", "DangcheomgakRecipe.fill(${recipe()}, ${neededValues()})") { result ->
            if (step != Step.FILLING) return@runScript
            if (result?.optBoolean("filled") == true) {
                submit()
            } else {
                val problem = result?.optString("problem") ?: "폼을 채우다가 문제가 생겼어요."
                finishWith(null, "$problem 제출하지 않았어요.")
            }
        }
    }

    /** 폼에 들어갈 값만 페이지에 넘긴다. */
    private fun neededValues(): JSONObject {
        val fields = recipe().getJSONArray("fields")
        val names = Array(fields.length()) { fields.getJSONObject(it).getString("value") }
        return JSONObject(values, names)
    }

    private fun submit() {
        // 제출을 시도한 순간부터는 중복 응모를 막기 위해 기록해 둔다.
        store.markSubmitted(event!!.getString("id"))
        step = Step.SUBMITTING
        expectedConfirm = recipe().optString("confirm").ifEmpty { null }
        val waitsForDone = recipe().has("done")
        failAfter(
            if (waitsForDone) 60_000 else 120_000,
            if (waitsForDone) "접수 안내가 보이지 않았어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요."
            else "제출 결과를 확인하지 못했어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.",
        )
        views.page.web.runScript("recipe-runner.js", "DangcheomgakRecipe.submit(${recipe()})") {}
        if (waitsForDone) checkDone()
    }

    /** 페이지 이동 없이 접수 안내가 나타나는 폼. 안내가 보이면 접수된 것으로 본다. */
    private fun checkDone() {
        timer.postDelayed({
            if (step != Step.SUBMITTING) return@postDelayed
            views.page.web.runScript("recipe-runner.js", "DangcheomgakRecipe.isDone(${recipe()})") { result ->
                if (step != Step.SUBMITTING) return@runScript
                if (result?.optBoolean("done") == true) {
                    store.addApplied(event!!.getString("id"))
                    finishWith(true, null)
                } else {
                    checkDone()
                }
            }
        }, 1_000)
    }

    private fun askResult() {
        timer.removeCallbacksAndMessages(null)
        step = Step.ASKING
        views.page.status.setText(R.string.ask_result)
        views.page.primary.visibility = View.VISIBLE
        views.page.secondary.visibility = View.VISIBLE
    }

    /** 사용자가 진행 중인 이벤트 페이지를 닫았다. */
    private fun stopWatching() {
        val submitted = step == Step.SUBMITTING || step == Step.ASKING
        views.page.web.stopLoading()
        finishWith(
            null,
            if (submitted) "접수됐는지 확인하지 못했어요. 이벤트 페이지에서 직접 확인해 주세요."
            else "응모를 멈췄어요. 제출하지 않았어요.",
        )
    }

    private fun failAfter(millis: Long, message: String) {
        timer.removeCallbacksAndMessages(null)
        timer.postDelayed({ finishWith(null, message) }, millis)
    }

    private fun finishWith(value: Boolean?, error: String?) {
        timer.removeCallbacksAndMessages(null)
        step = Step.IDLE
        expectedConfirm = null
        views.page.root.visibility = View.GONE
        answer(value, error)
    }

    companion object {
        const val EVENT_ID = "eventId"
        private const val ASSET_ORIGIN = "https://${WebViewAssetLoader.DEFAULT_DOMAIN}"
    }
}
