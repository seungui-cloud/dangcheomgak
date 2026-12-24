package com.dangcheomgak.app

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Log
import android.view.View
import android.webkit.WebView
import androidx.core.net.toUri
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.ProfileStore
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

const val TAG = "Dangcheomgak"

val Uri.origin: String get() = "$scheme://$encodedAuthority"
val siteOrigin = BuildConfig.SITE_URL.toUri().origin

/** 이벤트 페이지는 https만 앱에서 연다. 개발용 빌드는 개발 서버도 허용한다. */
fun canOpenInApp(uri: Uri) = uri.scheme == "https" || (BuildConfig.DEBUG && uri.origin == siteOrigin)

/** 로그인해 둔 전용 앱에서 해야 하는 곳(팔로우, 댓글). 앱 안 화면 대신 그 앱이나 브라우저로 연다. */
private val OWN_APP_HOSTS = listOf("instagram.com", "youtube.com", "youtu.be", "facebook.com", "threads.net", "threads.com")

fun opensInOwnApp(uri: Uri): Boolean {
    val host = uri.host?.lowercase() ?: return false
    return uri.scheme == "https" && OWN_APP_HOSTS.any { host == it || host.endsWith(".$it") }
}

fun Context.readAsset(name: String) = assets.open(name).bufferedReader().use { it.readText() }

@SuppressLint("SetJavaScriptEnabled")
fun WebView.setUp() {
    // 시험용 빌드(-PwebDebug=on)에서만 컴퓨터 크롬으로 화면을 살펴볼 수 있다. 배포 빌드는 꺼져 있다.
    if (BuildConfig.WEB_DEBUG) WebView.setWebContentsDebuggingEnabled(true)
    settings.javaScriptEnabled = true
    settings.domStorageEnabled = true
    settings.allowFileAccess = false
    settings.allowContentAccess = false
    // 폭을 고정한 페이지(예: width=720)도 화면에 맞게 줄여 다 보이게 하고, 손가락으로 확대할 수 있게 한다.
    settings.useWideViewPort = true
    settings.loadWithOverviewMode = true
    settings.setSupportZoom(true)
    settings.builtInZoomControls = true
    settings.displayZoomControls = false
}

/** 나 */
const val ME = "me"

/**
 * 사람마다 이벤트 페이지의 로그인 상태(쿠키·저장소)를 따로 둔다. 나는 원래 저장소를 쓴다.
 * WebView를 만든 직후, 다른 설정이나 페이지 열기보다 먼저 불러야 한다.
 * 이 휴대폰의 WebView가 지원하지 않으면 false: 모두 같은 로그인 상태를 쓴다.
 */
fun WebView.usePersonProfile(personId: String): Boolean {
    if (personId == ME) return true
    if (!WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) return false
    val name = "person-" + personId.filter { it.isLetterOrDigit() || it == '-' }.take(64)
    ProfileStore.getInstance().getOrCreateProfile(name)
    WebViewCompat.setProfile(this, name)
    return true
}

/** 상태 표시줄, 내비게이션 바, 키보드에 화면이 가려지지 않게 한다. */
fun View.avoidSystemBars() = ViewCompat.setOnApplyWindowInsetsListener(this) { view, insets ->
    val bars = insets.getInsets(
        WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime(),
    )
    view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
    WindowInsetsCompat.CONSUMED
}

/**
 * 입력 코드를 페이지에서 실행한다.
 * 페이지가 입력 코드를 가로채지 못하도록, globalThis 대신 함수 안에서만 보이는 객체에 담는다.
 * 실행 중 오류가 나면 null을 돌려준다.
 */
fun WebView.runScript(asset: String, call: String, onResult: (JSONObject?) -> Unit) {
    val script = "(() => { const globalThis = {}; ${context.readAsset(asset)}\nreturn JSON.stringify(globalThis.$call); })()"
    evaluateJavascript(script) { raw ->
        val text = JSONArray("[$raw]").opt(0) as? String
        onResult(text?.let(::JSONObject))
    }
}

/** 전화, 메일, 다른 앱으로 가는 링크를 연다. 페이지가 특정 앱 화면을 몰래 지정하지 못하게 막는다. */
fun Activity.openOutside(uri: Uri) {
    val intent = if (uri.scheme == "intent") {
        runCatching { Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME) }.getOrNull() ?: return
    } else {
        Intent(Intent.ACTION_VIEW, uri)
    }
    intent.addCategory(Intent.CATEGORY_BROWSABLE)
    intent.component = null
    intent.selector = null
    try {
        startActivity(intent)
    } catch (error: ActivityNotFoundException) {
        Log.w(TAG, "열 수 있는 앱이 없습니다: ${uri.scheme}", error)
        val fallback = intent.getStringExtra("browser_fallback_url")?.toUri()
        if (fallback?.scheme == "https") openOutside(fallback)
    }
}

/** 공개 이벤트 목록을 읽는다. 개인정보는 보내지 않는다. 화면을 그리는 스레드에서 부르면 안 된다. */
fun fetchEvents(): List<JSONObject> {
    val connection = URL("${BuildConfig.SITE_URL}/events.json").openConnection() as HttpURLConnection
    connection.connectTimeout = 10_000
    connection.readTimeout = 10_000
    connection.useCaches = false
    try {
        check(connection.responseCode == 200) { "이벤트 목록 응답 ${connection.responseCode}" }
        val list = JSONArray(connection.inputStream.bufferedReader().use { it.readText() })
        return List(list.length(), list::getJSONObject)
    } finally {
        connection.disconnect()
    }
}
