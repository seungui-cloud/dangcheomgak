package com.dangcheomgak.app

import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import android.webkit.JsResult
import android.webkit.ValueCallback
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
    private lateinit var ad: ApplyAd
    private val timer = Handler(Looper.getMainLooper())
    /** 화면이 바뀌기를 기다리는 확인. 시간 제한(timer)과 따로 지운다. */
    private val poll = Handler(Looper.getMainLooper())
    /** 제출 전 기다리는 동안 남은 초를 1초마다 바꿔 보여 준다. */
    private val countdown = Handler(Looper.getMainLooper())
    /** 이벤트 페이지가 열려 채우기 시작한 때(elapsedRealtime). 너무 빨리 제출하지 않는 데 쓴다. */
    private var fillStartedAt = 0L
    /** 이 이벤트에서 거절당해 다시 낸 횟수(RETRIES까지) */
    private var retries = 0
    /** 방금 채우고 '다음'을 누른 화면. 처음에는 -1 */
    private var previousScreen = -1
    private var event: JSONObject? = null
    /** 한 번에 응모(묶음)할 이벤트들. 확인 화면이 하나씩 응모할 때 그 이벤트를 event로 고른다. */
    private var bulkEvents: Map<String, JSONObject> = emptyMap()
    /** 사용자가 이벤트 페이지를 닫아 멈췄는지. 묶음이면 남은 이벤트도 응모하지 않는다. */
    private var stoppedByUser = false
    private var values = JSONObject()
    /** 누구로 응모하는지. 중복 응모 기록에 쓴다. */
    private var personKey = ""
    private var step = Step.IDLE
    /** '직접 입력할게요' 확인 창을 보는 동안은 제출하지 않는다. 그동안 제출할 차례가 되면 표시해 둔다. */
    private var holding = false
    /** 마지막 화면을 다 채우고 제출을 기다리는 중. 이때 아래 버튼은 '바로 제출하기'다. */
    private var waitingToSubmit = false
    private var submitWaiting = false
    /**
     * 사용자가 이벤트 페이지에서 직접 제출해야 하는 상태(채우고 멈추기, 직접 입력으로 바꿈).
     * 이때 '사이트에서 제출을 마쳤어요'를 누르면, 제출한 흔적(페이지 이동, 제출 버튼 누름)이 없을 때 한 번 더 확인한다.
     */
    private var userSubmits = false
    private var pageChangedSinceAsk = false
    /** 제출할 때 대신 '확인'을 누를 확인 창 문구. 한 번 쓰면 비운다. */
    private var expectedConfirm: String? = null
    private var answer: (value: Any?, error: String?) -> Unit = { _, _ -> }
    private val preview by lazy { BuildConfig.DEBUG && intent.getBooleanExtra(PREVIEW, false) }
    private var previewReported = false
    /** 채우고 멈추기 폼에서 사용자가 사진을 첨부할 때 */
    private val files = FileChooser(this)
    /** 이벤트 페이지. 응모할 사람이 바뀌면 그 사람의 로그인 상태로 새로 만든다(preparePage). */
    private lateinit var web: WebView

    /** 채우고 멈추기: 아는 칸만 채우고, 로그인·첨부·제출은 사용자가 한다. */
    private val manual get() = event?.let { recipe().optBoolean("stopBeforeSubmit") } == true

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // 최소 버전보다 낮은 앱은 응모하지 않는다. 메인 화면이 업데이트를 안내한다.
        if (Updater.mustUpdate(this)) return finish()
        store = Store(this)
        ad = ApplyAd(this, store).also { it.preload() }
        views = ActivityApplyBinding.inflate(layoutInflater)
        setContentView(views.root)
        views.root.avoidSystemBars()
        setUpConfirm()
        web = views.page.web
        setUpEventPage()
        onBackPressedDispatcher.addCallback(this) {
            if (step == Step.IDLE) leaveConfirm() else stopWatching()
        }
        if (preview) {
            startPreview(intent.getStringExtra(EVENT_ID).orEmpty())
            return
        }
        // 묶음은 확인 화면에 #_bulk로 알린다. 이벤트 id에는 _가 없다.
        val id = if (intent.hasExtra(BULK_IDS)) BULK_HASH else intent.getStringExtra(EVENT_ID).orEmpty()
        views.confirm.loadUrl("$ASSET_ORIGIN/assets/apply.html#${android.net.Uri.encode(id)}")
    }

    override fun onDestroy() {
        timer.removeCallbacksAndMessages(null)
        poll.removeCallbacksAndMessages(null)
        countdown.removeCallbacksAndMessages(null)
        super.onDestroy()
    }

    /** 확인 화면에서 뒤로 가기. 주관식 칸에 직접 쓴 답이 있으면 사라진다고 한 번 묻는다. */
    private fun leaveConfirm() {
        views.confirm.evaluateJavascript("window.__dangcheomgakTyped === true") { typed ->
            if (typed != "true" || step != Step.IDLE) return@evaluateJavascript finish()
            Sheet.show(
                this,
                icon = "✍️",
                title = getString(R.string.leave_typed_title),
                message = getString(R.string.leave_typed_message),
                primary = getString(R.string.leave_typed_stay),
                onPrimary = {},
                secondary = getString(R.string.leave_typed_leave),
                onSecondary = { finish() },
            )
        }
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
            // 사용자가 멈춘 응모는 확인 화면이 묶음의 남은 이벤트를 멈출 수 있게 표시한다.
            if (error != null && stoppedByUser) response.put("stopped", true)
            reply.postMessage(response.toString())
        }
        when (message.getString("type")) {
            "load" -> load(message.getString("eventId"), respond)
            "loadBulk" -> loadBulk(respond)
            "adStatus" -> respond(ad.status(), null)
            "ad" -> ad.show { allowed ->
                if (allowed) respond(true, null) else respond(null, "광고를 끝까지 보면 응모를 시작해요.")
            }
            "apply" -> {
                // 묶음이면 확인 화면이 고른 이벤트로 바꾼다. 앱이 불러온 묶음 안의 이벤트만 쓴다.
                if (bulkEvents.isNotEmpty() && step == Step.IDLE) {
                    event = bulkEvents[message.optString("eventId")] ?: return respond(null, "이벤트 정보를 다시 불러와 주세요.")
                }
                apply(message.getJSONObject("values"), message.optString("key"), respond)
            }
            // 한 번에 응모: 전에 제출했지만 접수를 확인하지 못한 이벤트를 사용자가 '접수됐어요'로 확인했다.
            // 이 묶음에서 불러온 이벤트이고, 그 사람으로 제출한 기록이 있을 때만 응모함으로 옮긴다.
            "accepted" -> {
                val id = message.optString("eventId")
                val key = message.optString("key")
                if (step == Step.IDLE && bulkEvents.containsKey(id) && key in store.submittedFor(id)) {
                    store.addApplied(key)
                    respond(true, null)
                } else respond(null, "이벤트 정보를 다시 불러와 주세요.")
            }
            "home" -> finish()
            // '먼저 할 일'의 페이지를 연다. 불러온 이벤트의 할 일 주소만 연다.
            "open" -> {
                val url = message.optString("url")
                val known = (bulkEvents.values + listOfNotNull(event)).any { item ->
                    val tasks = item.optJSONArray("tasks") ?: return@any false
                    (0 until tasks.length()).any { tasks.optJSONObject(it)?.optString("url") == url }
                }
                if (known && (url.startsWith("https://") || url.startsWith("http://"))) {
                    openOutside(url.toUri())
                    respond(true, null)
                } else respond(null, "열 수 없는 주소예요.")
            }
            // 자동 응모가 실패했을 때 사용자가 '문제 알리기'를 누르면 실패 기록을 사이트로 보낸다. 내 정보는 담지 않는다.
            "report" -> sendReport(message.optJSONObject("report") ?: JSONObject(), respond)
            "claimAnswers" -> claimAnswers(message.optJSONArray("requests") ?: org.json.JSONArray(), respond)
            "settleAnswers" -> settleAnswers(message.optJSONArray("items") ?: org.json.JSONArray(), respond)
        }
    }

    private fun load(eventId: String, respond: (Any?, String?) -> Unit) = thread {
        val result = runCatching { fetchEvents().find { it.getString("id") == eventId } }
        runOnUiThread {
            result.onFailure {
                Log.w(TAG, "이벤트 정보를 읽지 못했습니다.", it)
                respond(null, "이벤트 정보를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.")
            }.onSuccess { found ->
                event = found?.takeIf { canOpenInApp(it.getString("url").toUri()) && canOpenInApp(formUrl(it).toUri()) }
                val profile = intent.getStringExtra(MainActivity.EXTRA_PROFILE)?.let(::JSONObject)
                respond(
                    JSONObject().put("event", event).put("profile", profile)
                        .put("submitted", org.json.JSONArray(store.submittedFor(eventId)))
                        .put("ads", ad.enabled),
                    null,
                )
            }
        }
    }

    /**
     * 한 번에 응모할 이벤트들을 불러온다. 사이트가 넘긴 id 중 지금 목록에 있고 앱에서 열 수 있는 것만 쓴다.
     * 이미 제출한 기록(사람별)도 함께 넘겨, 확인 화면이 한 번 더 뺀다.
     */
    private fun sendReport(report: JSONObject, respond: (Any?, String?) -> Unit) {
        // 어디서 멈췄는지 앱이 아는 것을 덧붙인다: 단계와 열려 있던 페이지의 주소(쿼리 없이).
        val page = runCatching { web.url?.toUri()?.let { "${it.scheme}://${it.host}${it.path}" } }.getOrNull()
        val log = (report.optJSONObject("log") ?: JSONObject()).put("step", step.name).put("page", page)
        report.put("kind", "apply-failure").put("log", log)
        thread {
            val ok = runCatching {
                val connection = java.net.URL("${BuildConfig.SITE_URL}/api/reports").openConnection() as java.net.HttpURLConnection
                connection.requestMethod = "POST"
                connection.connectTimeout = 10_000
                connection.readTimeout = 10_000
                connection.doOutput = true
                connection.setRequestProperty("content-type", "application/json")
                connection.setRequestProperty(
                    "user-agent",
                    "Mozilla/5.0 (Linux; Android ${Build.VERSION.RELEASE}; ${Build.MODEL}) DangcheomgakApp/${BuildConfig.VERSION_NAME}",
                )
                connection.outputStream.use { it.write(report.toString().toByteArray()) }
                connection.responseCode.also { connection.disconnect() } in 200..299
            }.getOrDefault(false)
            runOnUiThread { if (ok) respond(true, null) else respond(null, "보내지 못했어요. 인터넷 연결을 확인해 주세요.") }
        }
    }

    /**
     * 답변 모음 글을 사이트에서 받는다(/api/answers). 이 휴대폰의 무작위 번호(answerClaimant)만 붙이고 이름·연락처는 보내지 않는다.
     * 받지 못하면 빈 결과를 돌려줘 확인 화면이 그 칸을 직접 적게 한다.
     */
    private fun claimAnswers(requests: org.json.JSONArray, respond: (Any?, String?) -> Unit) = thread {
        val answers = runCatching {
            val connection = java.net.URL("${BuildConfig.SITE_URL}/api/answers").openConnection() as java.net.HttpURLConnection
            connection.requestMethod = "POST"
            connection.connectTimeout = 10_000
            connection.readTimeout = 10_000
            connection.doOutput = true
            connection.setRequestProperty("content-type", "application/json")
            // hold: 1시간만 잡아 두고 제출할 때 확정한다(settleAnswers).
            val body = JSONObject().put("claimant", store.answerClaimant).put("requests", requests).put("hold", true)
            connection.outputStream.use { it.write(body.toString().toByteArray()) }
            try {
                if (connection.responseCode !in 200..299) error("답변 모음 응답 ${connection.responseCode}")
                JSONObject(connection.inputStream.bufferedReader().use { it.readText() }).optJSONObject("answers") ?: JSONObject()
            } finally {
                connection.disconnect()
            }
        }.onFailure { Log.w(TAG, "답변 모음을 받지 못했습니다.", it) }.getOrDefault(JSONObject())
        runOnUiThread { respond(answers, null) }
    }

    /** 제출 직전에 답변 모음 칸의 글을 알린다. 받은 글 그대로면 확정, 고쳐 썼으면 돌려준다. 실패하면 빈 결과로 그냥 낸다. */
    private fun settleAnswers(items: org.json.JSONArray, respond: (Any?, String?) -> Unit) = thread {
        val taken = runCatching {
            val connection = java.net.URL("${BuildConfig.SITE_URL}/api/answers/settle").openConnection() as java.net.HttpURLConnection
            connection.requestMethod = "POST"
            connection.connectTimeout = 10_000
            connection.readTimeout = 10_000
            connection.doOutput = true
            connection.setRequestProperty("content-type", "application/json")
            val body = JSONObject().put("claimant", store.answerClaimant).put("items", items)
            connection.outputStream.use { it.write(body.toString().toByteArray()) }
            try {
                if (connection.responseCode !in 200..299) error("답변 모음 확정 응답 ${connection.responseCode}")
                JSONObject(connection.inputStream.bufferedReader().use { it.readText() }).optJSONObject("taken") ?: JSONObject()
            } finally {
                connection.disconnect()
            }
        }.onFailure { Log.w(TAG, "답변 모음을 확정하지 못했습니다.", it) }.getOrDefault(JSONObject())
        runOnUiThread { respond(taken, null) }
    }

    private fun loadBulk(respond: (Any?, String?) -> Unit) = thread {
        val ids = intent.getStringArrayListExtra(BULK_IDS).orEmpty().toSet()
        val result = runCatching { fetchEvents().filter { it.getString("id") in ids } }
        runOnUiThread {
            result.onFailure {
                Log.w(TAG, "이벤트 정보를 읽지 못했습니다.", it)
                respond(null, "이벤트 정보를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.")
            }.onSuccess { found ->
                val usable = found.filter { canOpenInApp(it.getString("url").toUri()) && canOpenInApp(formUrl(it).toUri()) }
                bulkEvents = usable.associateBy { it.getString("id") }
                val profile = intent.getStringExtra(MainActivity.EXTRA_PROFILE)?.let(::JSONObject)
                val submitted = usable.flatMap { store.submittedFor(it.getString("id")) }
                respond(
                    JSONObject().put("events", org.json.JSONArray(usable)).put("profile", profile)
                        .put("person", intent.getStringExtra(BULK_PERSON) ?: ME)
                        .put("submitted", org.json.JSONArray(submitted))
                        .put("ads", ad.enabled),
                    null,
                )
            }
        }
    }

    private fun setUpEventPage() {
        val page = views.page
        page.close.setOnClickListener { stopWatching() }
        page.browser.setOnClickListener { web.url?.let { openOutside(it.toUri()) } }
        page.primary.setText(R.string.accepted)
        page.secondary.setText(R.string.not_accepted)
        page.primary.setOnClickListener {
            when {
                // 제출 전에 기다리는 동안에는 '바로 제출하기'
                waitingToSubmit && step == Step.FILLING -> confirmSubmitNow()
                userSubmits -> confirmUserSubmitted()
                else -> recordAccepted()
            }
        }
        // 자동으로 채우는 동안에는 '직접 입력할게요', 그 뒤에는 '아니요/그만할게요'
        page.secondary.setOnClickListener {
            if (step == Step.OPENING || step == Step.FILLING) confirmTakeOver() else finishWith(false, null)
        }
    }

    /**
     * 응모할 사람의 로그인 상태로 이벤트 페이지를 열 새 WebView를 만들어 화면의 것과 바꾼다.
     * 로그인 저장소는 WebView를 만들 때만 정할 수 있어, 사람을 바꿔 이어서 응모하면 새로 만든다.
     */
    private fun preparePage(personId: String) {
        val page = views.page
        val next = WebView(this)
        if (!next.usePersonProfile(personId)) {
            val companions = intent.getStringExtra(MainActivity.EXTRA_PROFILE)?.let(::JSONObject)?.optJSONArray("companions")
            val relation = companions?.let { list -> List(list.length(), list::getJSONObject) }
                ?.find { it.optString("id") == personId }?.optString("relation").orEmpty()
            Toast.makeText(this, getString(R.string.check_login, relation), Toast.LENGTH_LONG).show()
        }
        val parent = web.parent as ViewGroup
        val index = parent.indexOfChild(web)
        parent.removeViewAt(index)
        parent.addView(next, index, web.layoutParams)
        web.destroy()
        web = next
        web.setUp()
        web.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(view: WebView, url: String, message: String, result: JsResult): Boolean {
                // 직접 입력으로 바꿔 사용자가 제출한 뒤에도 접수 안내 창이면 접수로 기록한다. 창은 사용자에게 보여 준다.
                if (step == Step.ASKING && isAccepted(message)) {
                    poll.post {
                        if (step != Step.ASKING) return@post
                        store.markSubmitted(personKey)
                        store.addApplied(personKey)
                        finishWith(true, null)
                    }
                    return false
                }
                if (step != Step.SUBMITTING) return false
                // 제출 뒤 페이지가 거절 안내 창을 띄우면 기다리지 않고 실패로 알린다. 창은 그대로 보여 준다.
                if (REJECT_WORDS.any { it in message }) {
                    poll.post { if (step == Step.SUBMITTING) finishWith(null, rejected(message)) }
                    return false
                }
                // 제출 뒤의 다른 안내 창은 대신 닫는다. 창이 떠 있으면 페이지가 멈춰, 한 번에 응모가 다음 이벤트로 넘어가지 못한다.
                // 접수 안내면 접수된 것으로 기록하고, 아니면(이미 참여함, 입력 오류 등) 그 문구를 그대로 알려 준다.
                result.confirm()
                val accepted = isAccepted(message)
                poll.post {
                    if (step != Step.SUBMITTING) return@post
                    if (accepted) {
                        store.addApplied(personKey)
                        finishWith(true, null)
                    } else {
                        finishWith(null, getString(R.string.site_alert, message.trim().take(200)))
                    }
                }
                return true
            }

            override fun onJsConfirm(view: WebView, url: String, message: String, result: JsResult): Boolean {
                // 사용자는 확인 화면에서 이미 응모에 동의했다. 설명서에 적힌 문구의 확인 창 한 번만 대신 누른다.
                if (step != Step.SUBMITTING || message != expectedConfirm) return false
                expectedConfirm = null
                result.confirm()
                return true
            }

            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams,
            ): Boolean = files.show(callback, params)
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) =
                request.url.scheme !in listOf("http", "https")

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: android.webkit.WebResourceError) {
                if (!request.isForMainFrame) return
                val reason = error.description?.toString().orEmpty()
                Log.w(TAG, "이벤트 페이지를 열지 못했습니다: ${request.url} $reason")
                when (step) {
                    // 제출 뒤 넘어간 페이지가 열리지 않았다. 제출은 됐을 수 있으니 접수됐는지 묻는다.
                    // 한 번에 응모는 묻지 않고 확인하지 못한 것으로 넘어간다(결과 화면에서 '접수됐어요'로 고칠 수 있다).
                    Step.SUBMITTING ->
                        if (bulkEvents.isNotEmpty()) finishWith(null, "제출한 뒤 페이지가 열리지 않아 접수됐는지 확인하지 못했어요. 이벤트 페이지에서 직접 확인해 주세요.")
                        else askResult()
                    // 채우기 전에 페이지가 안 열리면 기다리지 않고 알린다(예: 암호화되지 않은 http 페이지).
                    Step.OPENING, Step.FILLING -> finishWith(null, getString(R.string.page_error, reason))
                    else -> Unit
                }
            }

            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                // 직접 제출하는 동안 페이지가 바뀌면 제출한 것으로 본다(대부분의 폼은 제출하면 다음 페이지로 간다).
                if (step == Step.ASKING && userSubmits) pageChangedSinceAsk = true
            }

            override fun onPageFinished(view: WebView, url: String) {
                page.host.text = url.toUri().host
                if (step == Step.ASKING && userSubmits) watchUserSubmit()
                if (url.toUri().origin != event?.let(::formUrl)?.toUri()?.origin) {
                    // 제출한 뒤 다른 사이트로 넘어갔다(예: 접수 뒤 다른 누리집으로 보내는 폼). 접수 안내 문구를 모르는 폼이면 접수됐는지 묻는다.
                    if (step == Step.SUBMITTING && !recipe().has("done")) askResult()
                    return
                }
                when (step) {
                    Step.OPENING -> fill()
                    // 접수 안내 문구를 아는 폼은 checkDone이 계속 살펴본다.
                    Step.SUBMITTING -> if (!recipe().has("done")) askResult()
                    else -> Unit
                }
            }
        }
    }

    private fun apply(newValues: JSONObject, key: String, respond: (Any?, String?) -> Unit) {
        val url = event?.let(::formUrl) ?: return respond(null, "이벤트 정보를 다시 불러와 주세요.")
        if (step != Step.IDLE) return respond(null, "이미 응모하고 있어요.")
        answer = respond
        stoppedByUser = false
        retries = 0
        values = newValues
        val eventId = event!!.getString("id")
        // 확인 화면이 준 값이 이 이벤트의 것일 때만 쓴다.
        personKey = key.takeIf { it == eventId || it.startsWith("$eventId:") } ?: eventId
        preparePage(personKey.substringAfter(':', ME))
        step = Step.OPENING
        views.page.status.setText(if (manual) R.string.manual_opening else R.string.working)
        views.page.primary.visibility = View.GONE
        // 자동 입력 도중에도 언제든 멈추고 직접 이어서 할 수 있다.
        views.page.secondary.setText(R.string.take_over)
        views.page.secondary.visibility = View.VISIBLE
        // 정답 창은 '직접 응모하기'로 연 화면(EventActivity)에서만 보인다. 자동 응모는 정답을 알아서 넣는다.
        views.page.answers.visibility = View.GONE
        views.page.root.visibility = View.VISIBLE
        // 채우고 멈추기 폼은 로그인 화면이 먼저 나올 수 있어 로그인할 시간을 준다.
        failAfter(
            if (manual) 600_000 else 30_000,
            if (manual) "응모 폼이 보이지 않았어요. 제출하지 않았어요." else "이벤트 페이지가 열리지 않았어요. 제출하지 않았어요.",
        )
        web.loadUrl(url)
        // 방문 집계 같은 스크립트가 끝나지 않아 '다 열림'(onPageFinished)이 끝내 오지 않는 누리집이 있다(국정원 추리퀴즈).
        // 화면은 이미 그려져 있으니, 조금 기다려도 그대로면 폼 찾기를 먼저 시작한다. 폼이 아직 없으면 fill이 알아서 더 기다린다.
        poll.postDelayed({
            if (step == Step.OPENING && web.url?.toUri()?.origin == url.toUri().origin) fill()
        }, 10_000)
    }

    /**
     * 점검(디버그 앱만): 이벤트를 새로 올리기 전에 에뮬레이터의 실제 앱 화면에서 폼을 끝까지 채워 보고 제출 직전에 멈춘다.
     * 확인 화면 없이 시험용 값으로 채우고, 결과는 logcat에 "$PREVIEW_LOG {json}" 한 줄로 남긴다(scripts/preview-event.mjs가 읽는다).
     */
    private fun startPreview(eventId: String) = load(eventId) { _, error ->
        val found = event
        if (error != null || found == null) {
            return@load previewDone(false, error ?: "이벤트가 목록에 없거나 앱에서 열 수 없는 주소예요(https가 아니거나 앱 밖 주소).")
        }
        if (!found.has("auto")) return@load previewDone(false, "자동 응모 설정(auto.recipe)이 없어요.")
        apply(previewValues(found), eventId) { _, problem -> previewDone(false, problem ?: "알 수 없는 이유로 멈췄어요.") }
    }

    private fun previewValues(event: JSONObject): JSONObject {
        val values = JSONObject()
            .put("profile.name", "홍길동").put("profile.phone", "01012345678")
            .put("phone.1", "010").put("phone.2", "1234").put("phone.3", "5678")
            .put("profile.email", "test@example.com").put("profile.zip", "04524").put("profile.address", "서울특별시 중구 세종대로 110")
            .put("profile.addressDetail", "1층").put("profile.instagram", "test_account")
            .put("profile.youtube", "@test_channel")
        val auto = event.getJSONObject("auto")
        auto.optJSONArray("questions")?.let { questions ->
            for (i in 0 until questions.length()) {
                val question = questions.getJSONObject(i)
                val first = question.optJSONArray("options")?.optString(0)?.ifEmpty { null }
                values.put("answer.${question.getString("id")}", first ?: "테스트")
            }
        }
        auto.optJSONArray("consents")?.let { for (i in 0 until it.length()) values.put("consent.$i", "1") }
        return values
    }

    private fun previewDone(ok: Boolean, message: String) {
        if (!preview || previewReported) return
        previewReported = true
        val result = JSONObject().put("ok", ok).put("message", message).put("url", web.url ?: "")
        Log.i(TAG, "$PREVIEW_LOG $result")
        views.page.status.text = if (ok) "점검 통과: $message" else "점검 실패: $message"
        views.page.root.visibility = View.VISIBLE
        views.page.primary.visibility = View.GONE
        views.page.secondary.visibility = View.GONE
    }

    private fun recipe() = event!!.getJSONObject("auto").getJSONObject("recipe")

    /** 화면을 차례로 채우고 '다음'을 눌러, 마지막 화면을 채운 뒤 제출한다. */
    private fun fill() {
        step = Step.FILLING
        previousScreen = -1
        fillStartedAt = android.os.SystemClock.elapsedRealtime()
        failAfter(180_000, "응모 화면을 끝까지 채우지 못했어요. 제출하지 않았어요.")
        fillNextScreen(0)
    }

    private fun fillNextScreen(attempt: Int) {
        web.runScript("recipe-runner.js", "DangcheomgakRecipe.which(${recipe()})") { found ->
            if (step != Step.FILLING) return@runScript
            val screen = found?.optInt("screen", -1) ?: -1
            if (screen < 0 || screen == previousScreen) {
                // 페이지가 바뀌는 중이거나 아직 그대로다.
                if (attempt < 30) {
                    poll.postDelayed({ fillNextScreen(attempt + 1) }, 500)
                } else {
                    finishWith(
                        null,
                        if (previousScreen < 0) "응모 폼을 찾지 못했어요. 마감됐거나 페이지가 바뀌었을 수 있어요. 제출하지 않았어요."
                        else "다음 화면으로 넘어가지 못했어요. 제출하지 않았어요.",
                    )
                }
                return@runScript
            }
            val last = found!!.optInt("last")
            web.runScript("recipe-runner.js", "DangcheomgakRecipe.fill(${recipe()}, ${neededValues()}, $screen)") { result ->
                if (step != Step.FILLING) return@runScript
                if (result?.optBoolean("filled") != true) {
                    val problem = result?.optString("problem") ?: "폼을 채우다가 문제가 생겼어요."
                    return@runScript finishWith(null, "$problem 제출하지 않았어요.")
                }
                // 선택 표시가 늦게 바뀌는 폼(구글 폼)을 위해 잠깐 기다린 뒤 확인하고 누른다.
                if (screen == last && manual) {
                    if (preview) return@runScript previewDone(true, "채우고 멈추기 폼을 끝까지 채웠어요(제출은 사용자가 해요).")
                    askManual()
                } else if (screen == last) {
                    // 페이지가 열린 지 몇 초 안에 내면 거절하는 폼이 있다(네이버 폼: "설문 상태가 변경되어"). 문항 수만큼 기다린다.
                    val waited = android.os.SystemClock.elapsedRealtime() - fillStartedAt
                    val delay = maxOf(500L, minSubmitMillis() - waited)
                    showSubmitWait(delay)
                    poll.postDelayed({ if (step == Step.FILLING) whenChosen(screen) { submitWhenFree() } }, delay)
                } else {
                    poll.postDelayed({ whenChosen(screen) { pressNext(screen) } }, 500)
                }
            }
        }
    }

    /**
     * 고른 선택지가 모두 선택 표시될 때까지 기다렸다가 then을 부른다. 다시 누르지는 않는다.
     * 구글 폼은 누른 뒤 표시를 늦게 바꾸는데, 휴대폰이 바쁘면 0.5초를 넘겨 '선택지를 고르지 못했어요'로 멈췄다(KIAT 설문, S23).
     * 3초가 지나도 그대로면 then이 부르는 next/submit이 그 이유를 알린다.
     */
    private fun whenChosen(screen: Int, attempt: Int = 0, then: () -> Unit) {
        if (step != Step.FILLING) return
        web.runScript("recipe-runner.js", "DangcheomgakRecipe.chosen(${recipe()}, $screen, ${neededValues()})") { result ->
            if (step != Step.FILLING) return@runScript
            // problem이 null이면 JSON에 null로 온다(optString은 "null"을 돌려주므로 isNull로 본다).
            val pending = result != null && !result.isNull("problem")
            if (pending && attempt < 6) poll.postDelayed({ whenChosen(screen, attempt + 1, then) }, 500) else then()
        }
    }

    private fun pressNext(screen: Int) {
        if (step != Step.FILLING) return
        web.runScript("recipe-runner.js", "DangcheomgakRecipe.next(${recipe()}, $screen, ${neededValues()})") { pressed ->
            if (step != Step.FILLING) return@runScript
            if (pressed?.optBoolean("pressed") != true) {
                val problem = pressed?.optString("problem")?.ifEmpty { null } ?: "다음 버튼을 찾지 못했어요."
                return@runScript finishWith(null, "$problem 제출하지 않았어요.")
            }
            previousScreen = screen
            poll.postDelayed({ fillNextScreen(0) }, 800)
        }
    }

    /** 폼에 들어갈 값만 페이지에 넘긴다. */
    private fun neededValues(): JSONObject {
        val screens = recipe().optJSONArray("pages")?.let { pages -> List(pages.length()) { pages.getJSONObject(it) } }.orEmpty() + recipe()
        val names = screens.flatMap { screen ->
            val fields = screen.getJSONArray("fields")
            // consent.<번호>:<글자>는 그 동의에 체크했는지(consent.<번호>)만 넘기면 된다.
            List(fields.length()) { fields.getJSONObject(it).getString("value").substringBefore(':') }
        }.filter { it in values.keys().asSequence().toSet() }
        return JSONObject(values, names.toTypedArray())
    }

    private fun submitWhenFree() {
        if (preview) return stopBeforeSubmit()
        if (holding) submitWaiting = true else submit()
    }

    /** 점검: 제출 버튼이 있는지만 보고 누르지 않는다. */
    private fun stopBeforeSubmit() {
        timer.removeCallbacksAndMessages(null)
        step = Step.ASKING
        web.evaluateJavascript(
            // recipe-runner.js의 press()와 같은 방법으로 찾되 누르지는 않는다.
            "(() => { const r = ${recipe()}; const f = document.querySelector(r.form || 'form'); " +
                "const { selector, text } = typeof r.submit === 'string' ? { selector: r.submit } : (r.submit || {}); " +
                "const b = selector && [...(f ? f.querySelectorAll(selector) : [])].find((el) => !text || el.textContent.replace(/\\s+/g, ' ').trim() === text); " +
                "return JSON.stringify({ submit: !!b, action: (f && f.getAttribute('action')) || '' }); })()",
        ) { raw ->
            val found = runCatching { JSONObject(JSONObject("{\"v\":$raw}").getString("v")) }.getOrNull()
            val action = found?.optString("action").orEmpty()
            when {
                found == null -> previewDone(false, "제출 버튼을 확인하지 못했어요.")
                recipe().has("submit") && !found.optBoolean("submit") -> previewDone(false, "모두 채웠지만 제출 버튼(${recipe().opt("submit")})을 찾지 못했어요.")
                action.startsWith("http://") -> previewDone(false, "폼이 암호화되지 않은 주소($action)로 보내요. 앱에서는 제출 뒤 페이지가 안 열려요.")
                else -> previewDone(true, "제출 직전까지 채웠어요(제출하지 않음).")
            }
        }
    }

    /** 마지막 화면을 채우고 제출을 기다리는 동안 남은 초를 보여 준다. 멈춘 것처럼 보이지 않게, 2초 넘게 기다릴 때만. */
    private fun showSubmitWait(millis: Long) {
        countdown.removeCallbacksAndMessages(null)
        if (millis < 2_000) return
        val until = android.os.SystemClock.elapsedRealtime() + millis
        // 기다리지 않고 바로 낼 수도 있다(거절될 수 있다고 확인받은 뒤).
        waitingToSubmit = true
        views.page.primary.setText(R.string.submit_now)
        views.page.primary.visibility = View.VISIBLE
        fun tick() {
            // 그 사이 직접 입력 등으로 바뀌었으면 아래 버튼은 그쪽이 쓰니 건드리지 않는다.
            if (step != Step.FILLING) {
                waitingToSubmit = false
                return
            }
            val left = ((until - android.os.SystemClock.elapsedRealtime() + 999) / 1_000).toInt()
            if (left <= 0) {
                hideSubmitNow()
                return views.page.status.setText(R.string.working)
            }
            views.page.status.text = getString(R.string.submit_wait, left)
            countdown.postDelayed({ tick() }, 1_000)
        }
        tick()
    }

    private fun hideSubmitNow() {
        if (!waitingToSubmit) return
        waitingToSubmit = false
        views.page.primary.visibility = View.GONE
    }

    /**
     * 기다리지 않고 바로 제출할지 확인받는다. 빨리 내면 거절하는 폼이 있다고 알린다.
     * 묻는 동안 기다림이 끝나도 제출하지 않고, '기다릴게요'나 바깥·뒤로 가기로 닫으면 미뤄 둔 제출을 이어서 한다.
     */
    private fun confirmSubmitNow() {
        if (holding) return
        holding = true
        submitWaiting = false
        val resume = {
            holding = false
            if (submitWaiting && step == Step.FILLING) submit()
            submitWaiting = false
        }
        Sheet.show(
            this,
            icon = "⚡",
            title = getString(R.string.submit_now_title),
            message = getString(R.string.submit_now_confirm),
            note = getString(R.string.submit_now_note),
            noteIcon = "⚠️",
            primary = getString(R.string.submit_now),
            onPrimary = {
                holding = false
                submitWaiting = false
                if (step == Step.FILLING) submit()
            },
            secondary = getString(R.string.submit_now_no),
            onSecondary = resume,
            onDismiss = resume,
        )
    }

    private fun submit() {
        // '바로 제출'로 먼저 내면 기다림 끝에 걸어 둔 제출 예약이 남는다. 거절 뒤 다시 채울 때 그 예약이 끼어들지 않게 지운다.
        poll.removeCallbacksAndMessages(null)
        countdown.removeCallbacksAndMessages(null)
        hideSubmitNow()
        // 제출을 시도한 순간부터는 중복 응모를 막기 위해 기록해 둔다.
        store.markSubmitted(personKey)
        step = Step.SUBMITTING
        // 제출한 뒤에는 직접 입력으로 바꿀 수 없다.
        views.page.secondary.visibility = View.GONE
        expectedConfirm = recipe().optString("confirm").ifEmpty { null }
        val waitsForDone = recipe().has("done")
        val limit = if (waitsForDone) 60 else 120
        // 접수 확인을 기다리는 동안 멈춘 것처럼 보이지 않게 남은 시간을 1초마다 보여 준다.
        showChecking(limit)
        failAfter(
            limit * 1_000L,
            if (waitsForDone) "접수 안내가 보이지 않았어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요."
            else "제출 결과를 확인하지 못했어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.",
        )
        web.runScript("recipe-runner.js", "DangcheomgakRecipe.submit(${recipe()}, ${neededValues()})") { pressed ->
            if (step != Step.SUBMITTING || pressed?.optBoolean("pressed") == true) return@runScript
            if (pressed?.optBoolean("formGone") == true) {
                // 폼이 이미 내려갔다: 기다리는 동안 사용자가 페이지의 '제출'을 눌렀을 수 있다.
                // 접수 안내를 보는 폼이면 checkDone이 이어서 확인하고, 아니면 접수됐는지 직접 확인해 달라고 한다(제출 기록은 남겨 둔다).
                if (!waitsForDone) finishWith(null, "폼이 이미 제출됐거나 접수 화면으로 바뀌었어요. 이벤트 페이지에서 접수됐는지 확인해 주세요.")
                return@runScript
            }
            val problem = pressed?.optString("problem")?.ifEmpty { null } ?: "제출 버튼을 찾지 못했어요."
            finishWith(null, "$problem 제출하지 않았어요.")
        }
        if (waitsForDone) checkDone()
    }

    /** 페이지 이동 없이 접수 안내가 나타나는 폼. 안내가 보이면 접수된 것으로 본다. */
    private fun checkDone() {
        timer.postDelayed({
            if (step != Step.SUBMITTING) return@postDelayed
            web.runScript("recipe-runner.js", "DangcheomgakRecipe.isDone(${recipe()}, ${neededValues()})") { result ->
                if (step != Step.SUBMITTING) return@runScript
                if (result?.optBoolean("done") == true) {
                    store.addApplied(personKey)
                    finishWith(true, null)
                } else if (result?.optBoolean("rejected") == true) {
                    if (result.optBoolean("retriable") && retries < RETRIES) retryAfterReject()
                    else finishWith(null, rejected(result.optString("rejectedText")))
                } else {
                    checkDone()
                }
            }
        }, 1_000)
    }

    /**
     * 다시 내면 받아 주는 거절(네이버 폼 INVALID_PARAM). 알림 창의 '확인'을 누르면 폼이 설문을 새로 불러온다.
     * 조금 더(5초 × 횟수) 기다린 뒤 지금 보이는 화면부터 다시 채워 낸다. 거절된 제출은 접수되지 않았으니 중복 응모가 아니다.
     */
    private fun retryAfterReject() {
        retries += 1
        timer.removeCallbacksAndMessages(null)
        web.runScript("recipe-runner.js", "DangcheomgakRecipe.dismissRejected()") { result ->
            if (step != Step.SUBMITTING) return@runScript
            if (result?.optBoolean("dismissed") != true) return@runScript finishWith(null, REJECTED)
            Log.i(TAG, "제출을 거절당해 다시 채워 냅니다(${retries}번째).")
            failAfter(60_000, REJECTED)
            poll.postDelayed({ if (step == Step.SUBMITTING) fill() }, 5_000L * retries)
        }
    }

    /** 페이지가 보여 준 거절 문구를 덧붙인다. 실패 제보에도 그대로 남아 어느 거절이었는지 알 수 있다. */
    private fun rejected(text: String?) =
        text?.trim()?.take(120)?.ifEmpty { null }?.let { "$REJECTED (페이지 안내: $it)" } ?: REJECTED

    /**
     * 페이지가 열린 뒤 제출하기까지 기다리는 시간. 채울 칸 하나에 0.75초, 적어도 2.5초, 길어도 15초.
     * 확장의 platform.js minSubmitMs와 같다. 바꾸면 둘 다 바꾼다.
     */
    private fun minSubmitMillis(): Long {
        val recipe = recipe()
        val screens = recipe.optJSONArray("pages")?.let { pages -> List(pages.length()) { pages.getJSONObject(it) } }.orEmpty() + recipe
        val fields = screens.sumOf { it.optJSONArray("fields")?.length() ?: 0 }
        return (fields * 750L).coerceIn(2_500L, 15_000L)
    }

    /** 채우고 멈추기: 남은 칸을 채우고 직접 제출한 뒤 알려 달라고 한다. */
    private fun askManual() {
        timer.removeCallbacksAndMessages(null)
        step = Step.ASKING
        startUserSubmit()
        views.page.status.setText(R.string.manual_ask)
        views.page.primary.setText(R.string.manual_submitted)
        views.page.secondary.setText(R.string.manual_stop)
        views.page.primary.visibility = View.VISIBLE
        views.page.secondary.visibility = View.VISIBLE
    }

    /**
     * 직접 입력으로 바꾸기 전에 확인받는다. 광고로 받은 횟수를 쓰는 사람에게는 접수되면 1회가 차감된다고 알린다.
     * 묻는 동안에도 자동 입력은 계속되므로, 확인을 누를 때 아직 제출 전일 때만 넘긴다.
     */
    private fun confirmTakeOver() {
        if (holding) return
        holding = true
        submitWaiting = false
        // '계속 자동으로'나 바깥·뒤로 가기로 닫으면 미뤄 둔 제출을 이어서 한다.
        val resume = {
            holding = false
            if (submitWaiting && step == Step.FILLING) submit()
            submitWaiting = false
        }
        Sheet.show(
            this,
            icon = "✍️",
            title = getString(R.string.take_over_title),
            message = getString(R.string.take_over_confirm),
            note = if (ad.enabled) getString(R.string.take_over_credit) else null,
            noteIcon = "🎟️",
            primary = getString(R.string.take_over_yes),
            onPrimary = {
                holding = false
                if (step == Step.OPENING || step == Step.FILLING) takeOver()
                else Toast.makeText(this, R.string.take_over_late, Toast.LENGTH_LONG).show()
            },
            secondary = getString(R.string.take_over_no),
            onSecondary = resume,
            onDismiss = resume,
        )
    }

    /**
     * 사용자가 자동 입력을 멈추고 직접 하기로 했다. 채운 칸은 그대로 두고 제출하지 않는다.
     * 사용자가 직접 제출한 뒤 알려 주면 기록한다. 접수 안내 문구를 아는 폼은 안내가 보이면 알아서 기록한다.
     */
    private fun takeOver() {
        timer.removeCallbacksAndMessages(null)
        poll.removeCallbacksAndMessages(null)
        step = Step.ASKING
        startUserSubmit()
        views.page.status.setText(R.string.take_over_ask)
        views.page.primary.setText(R.string.manual_submitted)
        views.page.secondary.setText(R.string.manual_stop)
        views.page.primary.visibility = View.VISIBLE
        views.page.secondary.visibility = View.VISIBLE
        if (event?.let { recipe().has("done") } == true) watchManualDone()
    }

    private fun watchManualDone() {
        poll.postDelayed({
            if (step != Step.ASKING) return@postDelayed
            web.runScript("recipe-runner.js", "DangcheomgakRecipe.isDone(${recipe()}, ${neededValues()})") { result ->
                if (step != Step.ASKING) return@runScript
                if (result?.optBoolean("done") == true) {
                    store.markSubmitted(personKey)
                    store.addApplied(personKey)
                    finishWith(true, null)
                } else {
                    watchManualDone()
                }
            }
        }, 1_500)
    }

    /** 접수된 것으로 기록한다. 누구로 응모했는지 사이트가 알 수 있게 사람까지 담은 키를 남긴다. */
    private fun recordAccepted() {
        if (event != null) {
            store.markSubmitted(personKey)
            store.addApplied(personKey)
        }
        finishWith(true, null)
    }

    private fun startUserSubmit() {
        userSubmits = true
        pageChangedSinceAsk = false
        watchUserSubmit()
    }

    /** 이벤트 페이지에서 제출 버튼을 누르거나 폼을 보내면 표시해 둔다. 페이지가 바뀌면 다시 붙인다. */
    private fun watchUserSubmit() = web.evaluateJavascript(WATCH_SUBMIT, null)

    /** '사이트에서 제출을 마쳤어요': 제출한 흔적이 없으면 정말 제출했는지 한 번 더 묻는다. */
    private fun confirmUserSubmitted() {
        if (pageChangedSinceAsk) return recordAccepted()
        web.evaluateJavascript("window.__dangcheomgakSubmitted === true") { submitted ->
            if (step != Step.ASKING) return@evaluateJavascript
            if (submitted == "true") return@evaluateJavascript recordAccepted()
            Sheet.show(
                this,
                icon = "🤔",
                title = getString(R.string.not_submitted_title),
                message = getString(R.string.not_submitted_text),
                note = getString(R.string.not_submitted_note),
                noteIcon = "👆",
                primary = getString(R.string.not_submitted_back),
                onPrimary = {},
                secondary = getString(R.string.not_submitted_record),
                onSecondary = { if (step == Step.ASKING) recordAccepted() },
            )
        }
    }

    private fun askResult() {
        // 한 번에 응모는 사용자가 지켜보지 않으니 묻지 않는다. 물으면 대답할 때까지 남은 이벤트가 모두 멈춘다.
        // 제출 뒤 페이지가 바뀌었고 거절 안내 창도 없었으니 접수된 것으로 기록하고 다음 이벤트로 넘어간다.
        if (bulkEvents.isNotEmpty()) {
            store.addApplied(personKey)
            return finishWith(true, null)
        }
        timer.removeCallbacksAndMessages(null)
        step = Step.ASKING
        userSubmits = false
        views.page.status.setText(R.string.ask_result)
        views.page.primary.setText(R.string.accepted)
        views.page.secondary.setText(R.string.not_accepted)
        views.page.primary.visibility = View.VISIBLE
        views.page.secondary.visibility = View.VISIBLE
    }

    /** 사용자가 진행 중인 이벤트 페이지를 닫았다. */
    private fun stopWatching() {
        stoppedByUser = true
        val submitted = step == Step.SUBMITTING || step == Step.ASKING
        web.stopLoading()
        finishWith(
            null,
            if (submitted) "접수됐는지 확인하지 못했어요. 이벤트 페이지에서 직접 확인해 주세요."
            else "응모를 멈췄어요. 제출하지 않았어요.",
        )
    }

    /** 제출한 뒤 접수 확인을 기다리는 동안의 안내. 남은 초를 줄여 가며 보여 준다. */
    private fun showChecking(seconds: Int) {
        if (step != Step.SUBMITTING) return
        views.page.status.text = getString(R.string.checking, seconds)
        if (seconds > 1) countdown.postDelayed({ showChecking(seconds - 1) }, 1_000)
    }

    private fun failAfter(millis: Long, message: String) {
        timer.removeCallbacksAndMessages(null)
        timer.postDelayed({ finishWith(null, message) }, millis)
    }

    private fun finishWith(value: Boolean?, error: String?) {
        userSubmits = false
        holding = false
        submitWaiting = false
        timer.removeCallbacksAndMessages(null)
        poll.removeCallbacksAndMessages(null)
        countdown.removeCallbacksAndMessages(null)
        step = Step.IDLE
        expectedConfirm = null
        views.page.root.visibility = View.GONE
        // 접수된 응모만 광고로 받은 횟수를 쓴다.
        if (value == true) ad.spend()
        answer(value, error)
    }

    /** 응모 폼 주소. 이벤트 안내 주소와 다를 수 있다. */
    private fun formUrl(event: JSONObject): String =
        event.optJSONObject("auto")?.optJSONObject("recipe")?.optString("url")?.ifEmpty { null } ?: event.getString("url")

    companion object {
        const val EVENT_ID = "eventId"
        /** 점검 실행(디버그 앱만). MainActivity가 previewEvent로 받아 넘긴다. */
        const val PREVIEW = "preview"
        const val PREVIEW_LOG = "DANGCHEOMGAK_PREVIEW"
        /** 한 번에 응모할 이벤트 id들과 누구로 응모할지(나는 me) */
        const val BULK_IDS = "bulkIds"
        const val BULK_PERSON = "bulkPerson"
        private const val BULK_HASH = "_bulk"
        /** 다시 낼 수 있는 거절을 받았을 때 다시 내 보는 횟수 */
        private const val RETRIES = 2
        /** 제출을 거절했다는 안내 문구(recipe-runner.js의 REJECTED와 같다) */
        /** 사용자가 이벤트 페이지의 제출 버튼을 눌렀는지 표시해 두는 스크립트. 글자로 제출 버튼인지 알아본다. */
        private const val WATCH_SUBMIT = """(() => {
  if (document.__dangcheomgakWatch) return;
  document.__dangcheomgakWatch = true;
  const mark = () => { window.__dangcheomgakSubmitted = true; };
  document.addEventListener("submit", mark, true);
  document.addEventListener("click", (event) => {
    const el = event.target.closest && event.target.closest("button, input[type=submit], input[type=button], input[type=image], a, [role=button]");
    if (!el) return;
    const text = (el.innerText || el.value || el.alt || el.getAttribute("aria-label") || "").replace(/\s+/g, "");
    if (/제출|응모|참여|등록|완료|보내기|신청|확인/.test(text)) mark();
  }, true);
})();"""
        private val REJECT_WORDS = listOf("제출에 실패하였습니다", "설문 상태가 변경되어")
        /** 제출 뒤 안내 창에서 접수됐다고 보는 문구 */
        private val DONE_WORDS = listOf(
            "완료되었", "완료됐", "완료 되었", "접수되었", "접수됐", "참여되었", "참여됐", "응모되었", "응모됐",
            "제출되었", "제출됐", "등록되었", "등록됐",
            // 띄어 쓴 알림도 있다(교육부·다음 캠페인: "정상적으로 접수 되었습니다.").
            "접수 되었", "참여 되었", "응모 되었", "제출 되었", "등록 되었",
        )

        /** 접수 문구가 있어도 접수로 보지 않는 말(이미 응모함, 실패, 다시 입력 등) */
        private val NOT_DONE_WORDS = listOf("이미", "중복", "실패", "오류", "불가", "다시", "없습니다", "않", "입력해")

        private fun isAccepted(message: String) =
            DONE_WORDS.any { it in message } && NOT_DONE_WORDS.none { it in message } && REJECT_WORDS.none { it in message }
        private const val REJECTED = "이벤트 페이지가 제출을 거절했어요. 이벤트 페이지에서 다시 제출해 보거나 접수됐는지 직접 확인해 주세요."
        private const val ASSET_ORIGIN = "https://${WebViewAssetLoader.DEFAULT_DOMAIN}"
    }
}
