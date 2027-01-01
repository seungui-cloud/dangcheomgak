package com.dangcheomgak.app

import android.Manifest
import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.os.PersistableBundle
import android.provider.Settings
import android.widget.Toast
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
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
import kotlin.concurrent.thread

/** 당첨각 사이트를 보여 주고, 이벤트 페이지와 자동 응모 화면을 연다. */
class MainActivity : ComponentActivity() {
    private lateinit var views: ActivityMainBinding
    private lateinit var store: Store
    private val askNotification = registerForActivityResult(ActivityResultContracts.RequestPermission()) {}
    /** Play에서 받은 앱의 인앱 업데이트. 사이트용 APK에서는 아무것도 하지 않는다. */
    private lateinit var playUpdate: PlayUpdate

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        playUpdate = PlayUpdate(this)
        store = Store(this)
        views = ActivityMainBinding.inflate(layoutInflater)
        setContentView(views.root)
        views.root.avoidSystemBars()

        val supported = WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) &&
            WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        if (!supported) {
            showProblem("🧩", getString(R.string.webview_old_title), getString(R.string.webview_old))
            views.updateRequiredButton.setOnClickListener { checkUpdate(asked = true) }
        views.updateRequiredLater.setOnClickListener { views.updateRequired.visibility = View.GONE }
        views.retry.setOnClickListener { recreate() }
            return
        }

        if (BuildConfig.KAKAO_NATIVE_KEY.isNotEmpty()) KakaoSdk.init(applicationContext, BuildConfig.KAKAO_NATIVE_KEY)

        val web = views.web
        web.setUp()
        // 사이트에서 받은 APK는 DangcheomgakSite도 붙인다. 사이트가 이 표시를 보고 'Play 버전으로 옮겨 주세요'를 보여 준다(1.0.1부터).
        web.settings.userAgentString += " DangcheomgakApp/${BuildConfig.VERSION_NAME}" + if (BuildConfig.SELF_UPDATE) " DangcheomgakSite" else ""
        web.webChromeClient = WebChromeClient()
        web.webViewClient = SiteClient()
        // 앱 기능은 당첨각 사이트에만 열어 둔다.
        WebViewCompat.addWebMessageListener(web, "DangcheomgakApp", setOf(siteOrigin)) { _, message, _, isMainFrame, _ ->
            if (isMainFrame) onSiteMessage(JSONObject(message.data.orEmpty()))
        }
        WebViewCompat.addDocumentStartJavaScript(web, readAsset("site-bridge.js").replace("__APP_VERSION__", BuildConfig.VERSION_NAME), setOf(siteOrigin))

        views.updateRequiredButton.setOnClickListener { checkUpdate(asked = true) }
        views.updateRequiredLater.setOnClickListener { views.updateRequired.visibility = View.GONE }
        views.retry.setOnClickListener {
            views.problem.visibility = View.GONE
            web.reload()
        }
        onBackPressedDispatcher.addCallback(this) {
            if (web.canGoBack()) web.goBack() else finish()
        }
        web.loadUrl(sharePage(intent) ?: BuildConfig.SITE_URL)
        // 이벤트 점검(디버그 앱만): adb shell am start -n <패키지>/com.dangcheomgak.app.MainActivity --es previewEvent <id>
        if (BuildConfig.DEBUG) intent.getStringExtra("previewEvent")?.let { id ->
            startActivity(Intent(this, ApplyActivity::class.java).putExtra(ApplyActivity.EVENT_ID, id).putExtra(ApplyActivity.PREVIEW, true))
        }

        NewEventsWorker.schedule(this)
        if (Build.VERSION.SDK_INT >= 33 && !store.askedNotification) {
            store.askedNotification = true
            askNotification.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        // 업데이트 알림처럼 이미 열린 화면으로 들어온 요청을 onResume에서 읽는다.
        setIntent(intent)
        sharePage(intent)?.let(views.web::loadUrl)
    }

    /** '공유 > 당첨각'으로 받은 글에서 주소를 찾아, 주소가 채워진 이벤트 제보 화면을 연다. */
    private fun sharePage(intent: Intent): String? {
        if (intent.action != Intent.ACTION_SEND) return null
        val text = intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty()
        intent.action = null
        val url = Regex("""https?://\S+""").find(text)?.value ?: return null
        return "${BuildConfig.SITE_URL}/?share=${android.net.Uri.encode(url)}"
    }

    override fun onResume() {
        super.onResume()
        visible = true
        reportApplied()
        checkMinimum()
        checkUpdate()
        checkReward()
        if (movingToPlay) askUninstall()
    }

    /**
     * 이벤트 제보 보상. 제보를 보낸 적이 있으면 10분에 한 번 서버에 묻고,
     * 광고 없는 기간이 새로 생기거나 늘었으면 한 번 알려 준다.
     */
    private fun checkReward() {
        if (!store.sentReport || System.currentTimeMillis() - store.rewardCheckedAt < 10 * 60_000) return
        store.rewardCheckedAt = System.currentTimeMillis()
        val reporter = store.reporterId
        thread {
            val result = runCatching { Rewards.adFreeUntil(reporter) }
            runOnUiThread {
                result.onFailure { Log.w(TAG, "제보 보상을 확인하지 못했습니다.", it) }.onSuccess { until ->
                    if (until <= System.currentTimeMillis()) return@onSuccess
                    store.adFreeUntil = until
                    sendReporterState()
                    if (until > store.adFreeAnnounced && !isDestroyed) {
                        store.adFreeAnnounced = until
                        Sheet.show(
                            this,
                            icon = "🎁",
                            title = getString(R.string.reward_title),
                            message = getString(R.string.reward_text, rewardEndLabel(until)),
                            primary = getString(R.string.reward_ok),
                            onPrimary = {},
                        )
                    }
                }
            }
        }
    }

    /** "12월 26일(토)"처럼 광고 없는 기간의 마지막 날. 끝나는 때는 자정이라 그 순간은 빼고 센다. */
    private fun rewardEndLabel(until: Long): String =
        java.time.Instant.ofEpochMilli(until - 1).atZone(java.time.ZoneId.of("Asia/Seoul"))
            .format(java.time.format.DateTimeFormatter.ofPattern("M월 d일(E)", java.util.Locale.KOREAN))

    /**
     * 사이트에 제보 보상 상태를 알린다. sending이면 이벤트 제보를 보내려는 것이라 제보 번호도 준다.
     * 결과는 dangcheomgak:reporter-state 이벤트로 돌려준다.
     */
    private fun sendReporterState(sending: Boolean = false) {
        if (isDestroyed || views.web.url?.toUri()?.origin != siteOrigin) return
        if (sending) store.sentReport = true
        val detail = JSONObject()
            .put("adFreeUntil", store.adFreeUntil.takeIf { it > System.currentTimeMillis() }?.let { java.time.Instant.ofEpochMilli(it).toString() } ?: JSONObject.NULL)
        if (sending) detail.put("reporter", store.reporterId)
        views.web.evaluateJavascript("window.dispatchEvent(new CustomEvent('dangcheomgak:reporter-state', { detail: $detail }))", null)
    }

    /**
     * 응모에 꼭 필요한 최소 버전을 확인한다. 이 앱이 그보다 낮으면 업데이트 화면을 띄운다.
     * 인터넷이 안 되면 마지막으로 받아 둔 값으로 판단한다.
     */
    private fun checkMinimum() {
        if (Updater.mustUpdate(this)) showUpdateRequired()
        thread {
            runCatching { Updater.refreshMinimum(applicationContext) }
                .onFailure { Log.w("Updater", "최소 버전을 확인하지 못했습니다.", it) }
            runOnUiThread {
                if (isFinishing) return@runOnUiThread
                if (Updater.mustUpdate(this)) showUpdateRequired() else views.updateRequired.visibility = View.GONE
            }
        }
    }

    /** 업데이트 화면. 사이트용 앱은 새 버전을 받아 설치하고, Play에서 받은 앱은 Play의 앱 화면을 연다. */
    private fun showUpdateRequired() {
        views.updateRequired.visibility = View.VISIBLE
    }

    override fun onPause() {
        super.onPause()
        visible = false
        CookieManager.getInstance().flush()
    }

    /** 설치 허용을 기다리는 새 버전 */
    private var waitingRelease: Updater.Release? = null

    /**
     * 앱을 쓰는 중에는 설치가 앱을 닫아 버리므로, 새 버전이 있으면 한 번 묻고 설치한다.
     * 앱을 쓰지 않을 때는 NewEventsWorker가 묻지 않고 설치한다.
     */
    private fun checkUpdate(asked: Boolean = false) {
        // Play에서 받은 앱은 Play 인앱 업데이트를 쓴다. 쓸 수 없으면(Play 밖에서 설치 등) Play의 앱 화면을 연다.
        if (!BuildConfig.SELF_UPDATE) {
            val required = Updater.mustUpdate(this)
            when {
                asked -> playUpdate.startNow { openOutside(Updater.playStoreUri(this).toUri()) }
                required || Updater.dueForCheck(this, Updater.CHECK_ON_OPEN_EVERY) -> playUpdate.checkOnOpen(required)
            }
            return
        }
        waitingRelease?.let { release ->
            if (Updater.canInstall(this)) startUpdate(release)
            return
        }
        // 업데이트 알림을 눌러 들어왔으면 바로 확인한다.
        val fromNotice = intent.getBooleanExtra(Updater.EXTRA_UPDATE, false)
        intent.removeExtra(Updater.EXTRA_UPDATE)
        if (!asked && !fromNotice && !Updater.dueForCheck(this, Updater.CHECK_ON_OPEN_EVERY)) return
        thread {
            val release = runCatching { Updater.latest(applicationContext) }
                .onFailure { Log.w("Updater", "새 버전을 확인하지 못했습니다.", it) }
                .getOrNull()
            runOnUiThread {
                when {
                    release != null -> offerUpdate(release, fromNotice || asked)
                    asked -> Toast.makeText(this, R.string.update_latest, Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun offerUpdate(release: Updater.Release, fromNotice: Boolean) {
        if (isFinishing) return
        // '나중에'를 누른 버전은 하루 동안 다시 묻지 않는다. 알림을 눌러 들어오거나 직접 업데이트를 누르면 묻는다.
        if (!fromNotice && Updater.isSnoozed(this, release)) return
        val later = { Updater.snooze(this, release) }
        if (Updater.canInstall(this)) {
            if (fromNotice) return startUpdate(release)
            Sheet.show(
                this,
                icon = "🎁",
                title = getString(R.string.update_allow_title),
                message = getString(R.string.update_now_text),
                primary = getString(R.string.update_now),
                onPrimary = { startUpdate(release) },
                secondary = getString(R.string.later),
                onSecondary = later,
                onDismiss = later,
                closeOnOutsideTap = false,
            )
            return
        }
        waitingRelease = release
        Sheet.show(
            this,
            icon = "🎁",
            title = getString(R.string.update_allow_title),
            message = getString(R.string.update_allow_text),
            primary = getString(R.string.update_allow_button),
            onPrimary = { startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, "package:$packageName".toUri())) },
            secondary = getString(R.string.later),
            onSecondary = {
                waitingRelease = null
                later()
            },
            onDismiss = later,
            closeOnOutsideTap = false,
        )
    }

    private fun startUpdate(release: Updater.Release) {
        waitingRelease = null
        Toast.makeText(this, R.string.update_downloading, Toast.LENGTH_SHORT).show()
        thread {
            runCatching { Updater.install(applicationContext, release) }
                .onFailure { Log.w("Updater", "업데이트를 받지 못했습니다.", it) }
        }
    }

    private fun onSiteMessage(message: JSONObject) {
        when (message.optString("type")) {
            "ready" -> reportApplied()
            "update" -> checkUpdate(asked = true)
            "tester" -> onTesterCode(if (message.has("code")) message.optString("code") else null)
            "reporter" -> sendReporterState(sending = message.optBoolean("sending"))
            // 최소 버전보다 낮으면 응모하지 않고 업데이트 화면을 보여 준다.
            "apply" -> if (Updater.mustUpdate(this)) showUpdateRequired() else withProfile { profile ->
                startActivity(
                    Intent(this, ApplyActivity::class.java)
                        .putExtra(ApplyActivity.EVENT_ID, message.getString("id"))
                        .putExtra(EXTRA_PROFILE, profile),
                )
            }
            "bulk" -> if (Updater.mustUpdate(this)) showUpdateRequired() else startBulk(message)
            "copy" -> copyForSite(message.optString("text"))
            "moveToPlay" -> if (BuildConfig.SELF_UPDATE) moveToPlay()
        }
    }

    /**
     * 사이트의 옮기기 코드를 클립보드에 복사한다(1.0.1부터). 이름·연락처가 들어 있어 '민감한 내용'으로 표시해
     * 키보드의 클립보드 미리보기에 보이지 않게 한다. 결과는 dangcheomgak:copied로 돌려준다.
     */
    private fun copyForSite(text: String) {
        val ok = text.isNotEmpty() && text.length < 200_000 && runCatching {
            val clip = ClipData.newPlainText(getString(R.string.app_name), text)
            if (Build.VERSION.SDK_INT >= 33) {
                clip.description.extras = PersistableBundle().apply { putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true) }
            }
            getSystemService(ClipboardManager::class.java).setPrimaryClip(clip)
        }.isSuccess
        if (isDestroyed || views.web.url?.toUri()?.origin != siteOrigin) return
        views.web.evaluateJavascript("window.dispatchEvent(new CustomEvent('dangcheomgak:copied', { detail: { ok: $ok } }))", null)
    }

    /**
     * 사이트 APK를 Play 판으로 옮긴다: Play 스토어의 당첨각 화면을 열고, 그 위에 이 앱 삭제 확인을 띄운다.
     * 서명 키가 달라 Play 판으로 덮어 설치되지 않으므로 지운 뒤 Play 화면에서 '설치'를 누르게 한다.
     */
    private fun moveToPlay() {
        val page = Intent(Intent.ACTION_VIEW, Updater.playStoreUri(this).toUri())
        // Play 스토어 앱으로 열고, 없으면(드묾) 주소를 열 수 있는 앱으로 연다.
        runCatching { startActivities(arrayOf(Intent(page).setPackage("com.android.vending"), uninstallIntent())) }
            .recoverCatching { startActivities(arrayOf(page, uninstallIntent())) }
            .onFailure {
                Log.w(TAG, "Play 화면이나 삭제 확인을 열지 못했습니다.", it)
                openOutside(Updater.playStoreUri(this).toUri())
            }
        movingToPlay = true
    }

    /** Play 판으로 옮기는 중. 지우지 않고 이 앱으로 돌아오면(Play 화면이 삭제 확인을 덮었거나 취소) 한 번 더 묻는다. */
    private var movingToPlay = false

    @Suppress("DEPRECATION")
    private fun uninstallIntent() = Intent(Intent.ACTION_DELETE, "package:$packageName".toUri())

    private fun askUninstall() {
        movingToPlay = false
        Sheet.show(
            this,
            icon = "📲",
            title = getString(R.string.move_title),
            message = getString(R.string.move_text),
            primary = getString(R.string.move_uninstall),
            onPrimary = { runCatching { startActivity(uninstallIntent()) } },
            secondary = getString(R.string.later),
        )
    }

    /** 자동 응모할 수 있는 이벤트들을 한 번에 응모한다. 확인 화면이 목록과 동의를 보여 주고, 동의하면 차례로 응모한다. */
    private fun startBulk(message: JSONObject) {
        val list = message.optJSONArray("ids") ?: return
        // 이벤트 id 모양인 것만 받는다.
        val ids = List(list.length()) { list.optString(it) }.filter { it.matches(Regex("[a-z0-9][a-z0-9-]{2,99}")) }.distinct()
        val person = message.optString("person").takeIf { it.matches(Regex("[A-Za-z0-9_-]{1,64}")) } ?: ME
        if (ids.isEmpty()) return
        withProfile { profile ->
            startActivity(
                Intent(this, ApplyActivity::class.java)
                    .putStringArrayListExtra(ApplyActivity.BULK_IDS, ArrayList(ids))
                    .putExtra(ApplyActivity.BULK_PERSON, person)
                    .putExtra(EXTRA_PROFILE, profile),
            )
        }
    }

    /**
     * 계정 화면의 테스터 코드. code가 null이면 지금 상태만 알리고, 빈 글자면 지운다.
     * 결과는 dangcheomgak:tester-state 이벤트로 사이트에 돌려준다. 코드는 서버에서만 확인하고 저장하지 않는다.
     */
    private fun onTesterCode(code: String?) {
        fun reply(result: String) {
            if (isDestroyed || views.web.url?.toUri()?.origin != siteOrigin) return
            val detail = JSONObject().put("active", store.testerToken != null).put("result", result)
            views.web.evaluateJavascript("window.dispatchEvent(new CustomEvent('dangcheomgak:tester-state', { detail: $detail }))", null)
        }
        when {
            code == null -> reply("state")
            code.isBlank() -> {
                store.testerToken = null
                reply("cleared")
            }
            else -> thread {
                val result = runCatching { Tester.redeem(code) }
                runOnUiThread {
                    result.onSuccess { token -> if (token != null) store.testerToken = token }
                        .onFailure { Log.w(TAG, "테스터 코드를 확인하지 못했습니다.", it) }
                    reply(result.fold({ if (it != null) "ok" else "wrong" }, { "offline" }))
                }
            }
        }
    }

    /**
     * 사이트가 이 휴대폰에 저장해 둔 내 정보를 읽는다. 앱은 따로 보관하지 않는다.
     * person은 메인에서 고른 사람(나는 me)이다.
     */
    private fun withProfile(use: (String?) -> Unit) {
        if (views.web.url?.toUri()?.origin != siteOrigin) return use(null)
        // 함께 응모할 사람도 내 정보에 붙여 넘긴다.
        val read = "(() => { const p = localStorage.getItem('dangcheomgak.profile'); if (!p) return null;" +
            " return JSON.stringify({ ...JSON.parse(p), companions: JSON.parse(localStorage.getItem('dangcheomgak.companions') || '[]')," +
            " person: JSON.parse(localStorage.getItem('dangcheomgak.person') || '\"me\"') }); })()"
        views.web.evaluateJavascript(read) { raw ->
            use(JSONArray("[$raw]").opt(0) as? String)
        }
    }

    /**
     * 사이트의 '직접 응모하기'가 남긴 표시(어느 이벤트를 누구로, 어느 주소로)를 읽고 지운다.
     * 이벤트 페이지가 접수 안내를 보여 주면 그 기록을 응모함으로 옮기는 데 쓴다. 개인정보는 들어 있지 않다.
     */
    private fun takeManualApply(use: (String?) -> Unit) {
        if (views.web.url?.toUri()?.origin != siteOrigin) return use(null)
        val read = "(() => { const v = localStorage.getItem('dangcheomgak.manual'); localStorage.removeItem('dangcheomgak.manual'); return v; })()"
        views.web.evaluateJavascript(read) { raw ->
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
        // 제출은 했지만 접수를 확인하지 못한 응모도 알려 준다. 사이트는 아직 '응모 전'인 것만 '접수 확인 필요'로 보여 준다.
        val waiting = JSONArray(store.submitted.filter { it !in store.applied })
        views.web.evaluateJavascript("window.dispatchEvent(new CustomEvent('dangcheomgak:submitted', { detail: $waiting }))", null)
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

    /** 사이트를 띄우지 못할 때 화면 가운데에 그림 글자, 제목, 설명, '다시 시도'를 보여 준다. */
    private fun showProblem(icon: String, title: String, text: String) {
        views.problemIcon.text = icon
        views.problemTitle.text = title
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
            if (opensInOwnApp(uri)) {
                openOutside(uri)
            } else if (canOpenInApp(uri)) {
                withProfile { profile ->
                    takeManualApply { manual ->
                        startActivity(
                            Intent(this@MainActivity, EventActivity::class.java)
                                .setData(uri)
                                .putExtra(EXTRA_PROFILE, profile)
                                .putExtra(EventActivity.EXTRA_MANUAL, manual),
                        )
                    }
                }
            } else {
                openOutside(uri)
            }
            return true
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) showProblem("📡", getString(R.string.offline_title), getString(R.string.offline))
        }
    }

    companion object {
        const val EXTRA_PROFILE = "profile"

        /** 앱이 화면에 떠 있는지. 업데이트 확인 화면을 바로 띄울지 알림으로 알릴지 정한다. */
        @Volatile
        var visible = false

        private fun isKakaoLogin(uri: Uri) =
            uri.scheme == "https" && uri.host in listOf("kauth.kakao.com", "accounts.kakao.com")
    }
}
