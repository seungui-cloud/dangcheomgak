package com.dangcheomgak.app

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.edit
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * 당첨각 사이트에 올린 새 앱을 받아 설치한다.
 * - 사이트의 /app/version.json에 적힌 SHA-256과 받은 파일이 같을 때만 설치한다.
 * - 안드로이드도 지금 앱과 같은 서명인지 다시 확인하므로, 다른 사람이 만든 앱으로 바뀌지 않는다.
 * - 처음 한 번은 사용자가 '이 앱에서 설치 허용'과 설치 확인을 눌러야 한다. 그 뒤로는 안드로이드 12부터 묻지 않고 설치될 수 있다.
 * - Play 스토어로 배포하면 스토어가 업데이트하므로 이 기능은 꺼야 한다(스토어 정책).
 */
object Updater {
    private const val TAG = "Updater"
    private const val CHANNEL = "app-update"
    /** 앱을 쓰지 않을 때(NewEventsWorker) 확인하는 간격 */
    const val CHECK_EVERY = 6 * 60 * 60 * 1000L

    /** 앱을 열 때 확인하는 간격. 배포 직후에도 너무 늦지 않게 안내한다. */
    const val CHECK_ON_OPEN_EVERY = 30 * 60 * 1000L

    /** 업데이트 알림을 눌러 앱을 열었음을 알린다. */
    const val EXTRA_UPDATE = "update"

    fun openIntent(context: Context) = Intent(context, MainActivity::class.java)
        .putExtra(EXTRA_UPDATE, true)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)

    data class Release(val versionCode: Int, val versionName: String, val url: String, val sha256: String)

    /** 새 버전이 있으면 알려 준다. 네트워크를 쓰므로 백그라운드에서 부른다. */
    fun latest(context: Context? = null): Release? {
        val json = JSONObject(get("${BuildConfig.SITE_URL}/app/version.json").decodeToString())
        context?.let { rememberMinimum(it, json) }
        val release = Release(
            versionCode = json.getInt("versionCode"),
            versionName = json.getString("versionName"),
            url = json.getString("url"),
            sha256 = json.getString("sha256").lowercase(),
        )
        return release.takeIf { it.versionCode > BuildConfig.VERSION_CODE }
    }

    /**
     * 응모에 꼭 필요한 최소 버전(version.json의 minVersionCode)을 받아 둔다. 네트워크를 쓰므로 백그라운드에서 부른다.
     * 이벤트 폼이 바뀌어 예전 버전으로 응모하면 안 될 때, 사이트에서 이 값을 올리면 그보다 낮은 앱은 응모를 막는다.
     */
    fun refreshMinimum(context: Context) {
        rememberMinimum(context, JSONObject(get("${BuildConfig.SITE_URL}/app/version.json").decodeToString()))
    }

    private fun rememberMinimum(context: Context, json: JSONObject) {
        context.getSharedPreferences("update", Context.MODE_PRIVATE).edit {
            putInt("minVersionCode", json.optInt("minVersionCode", 0))
            // 광고 1번에 주는 자동 응모 횟수와 그 안내 앞에 붙일 말. 앱 업데이트 없이 사이트에서 바꾼다.
            json.optJSONObject("ads")?.let { ads ->
                putInt("adPerView", ads.optInt("perView", DEFAULT_AD_PER_VIEW).coerceIn(1, 20))
                putString("adPromo", ads.optString("promo"))
            }
        }
    }

    /** 광고 1번을 끝까지 보면 주는 자동 응모 횟수. 마지막으로 받아 둔 값(처음에는 기본값)을 쓴다. */
    fun adPerView(context: Context) =
        context.getSharedPreferences("update", Context.MODE_PRIVATE).getInt("adPerView", DEFAULT_AD_PER_VIEW)

    /** 광고 횟수 안내 앞에 붙일 말(예: 출시 기념으로). 없으면 빈 글자 */
    fun adPromo(context: Context) =
        context.getSharedPreferences("update", Context.MODE_PRIVATE).getString("adPromo", DEFAULT_AD_PROMO).orEmpty()

    private const val DEFAULT_AD_PER_VIEW = 5
    private const val DEFAULT_AD_PROMO = "출시 기념으로"

    /** 이 앱이 최소 버전보다 낮아 업데이트해야 응모할 수 있는지. 마지막으로 받아 둔 값으로 판단한다(인터넷이 없어도). */
    fun mustUpdate(context: Context) =
        context.getSharedPreferences("update", Context.MODE_PRIVATE).getInt("minVersionCode", 0) > BuildConfig.VERSION_CODE

    /** 업데이트 화면에서 사용자가 누르는 업데이트. Play에서 받은 앱은 Play의 앱 화면을 연다. */
    fun playStoreUri(context: Context) = "https://play.google.com/store/apps/details?id=${context.packageName}"

    /** '나중에'를 누른 버전은 하루 동안 다시 묻지 않는다(앱을 열 때의 카드와 알림 모두). 필수 업데이트는 따로 막는다. */
    fun snooze(context: Context, release: Release) {
        context.getSharedPreferences("update", Context.MODE_PRIVATE).edit {
            putInt("snoozedVersion", release.versionCode)
            putLong("snoozedUntil", System.currentTimeMillis() + SNOOZE_MILLIS)
        }
    }

    fun isSnoozed(context: Context, release: Release): Boolean {
        val prefs = context.getSharedPreferences("update", Context.MODE_PRIVATE)
        return prefs.getInt("snoozedVersion", 0) == release.versionCode && System.currentTimeMillis() < prefs.getLong("snoozedUntil", 0)
    }

    private const val SNOOZE_MILLIS = 24 * 60 * 60 * 1000L

    fun dueForCheck(context: Context, every: Long = CHECK_EVERY): Boolean {
        val prefs = context.getSharedPreferences("update", Context.MODE_PRIVATE)
        val now = System.currentTimeMillis()
        if (now - prefs.getLong("checkedAt", 0) < every) return false
        prefs.edit { putLong("checkedAt", now) }
        return true
    }

    fun canInstall(context: Context) = context.packageManager.canRequestPackageInstalls()

    /** 받아서 검사한 뒤 설치를 시작한다. 사용자 확인이 필요하면 UpdateReceiver가 처리한다. */
    fun install(context: Context, release: Release) {
        val apkUrl = URL(URL(BuildConfig.SITE_URL), release.url)
        // 앱은 당첨각 사이트에서만 받는다.
        require(apkUrl.toString().startsWith("${BuildConfig.SITE_URL}/")) { "다른 곳의 앱 주소" }
        val file = File(context.cacheDir, "update.apk")
        file.writeBytes(get(apkUrl.toString()))
        val digest = MessageDigest.getInstance("SHA-256").digest(file.readBytes()).joinToString("") { "%02x".format(it) }
        if (digest != release.sha256) {
            file.delete()
            error("받은 앱이 version.json과 다릅니다.")
        }

        val installer = context.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
            setAppPackageName(context.packageName)
            if (Build.VERSION.SDK_INT >= 31) setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
        }
        val sessionId = installer.createSession(params)
        installer.openSession(sessionId).use { session ->
            session.openWrite("base.apk", 0, file.length()).use { out ->
                file.inputStream().use { it.copyTo(out) }
                session.fsync(out)
            }
            val callback = PendingIntent.getBroadcast(
                context,
                sessionId,
                Intent(context, UpdateReceiver::class.java),
                PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0),
            )
            session.commit(callback.intentSender)
        }
        file.delete()
        Log.i(TAG, "새 버전 ${release.versionName} 설치를 시작했습니다.")
    }

    /** 앱이 화면에 없을 때: 눌러서 업데이트하도록 알린다. */
    fun notify(context: Context, text: String, open: Intent) {
        val manager = NotificationManagerCompat.from(context)
        if (!manager.areNotificationsEnabled()) return
        manager.createNotificationChannel(
            NotificationChannel(CHANNEL, context.getString(R.string.channel_update), NotificationManager.IMPORTANCE_DEFAULT),
        )
        val pending = PendingIntent.getActivity(context, 2, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        try {
            manager.notify(
                2,
                NotificationCompat.Builder(context, CHANNEL)
                    .setSmallIcon(R.drawable.ic_notification)
                    .setContentTitle(context.getString(R.string.update_ready))
                    .setContentText(text)
                    .setContentIntent(pending)
                    .setAutoCancel(true)
                    .build(),
            )
        } catch (error: SecurityException) {
            Log.w(TAG, "알림을 보낼 수 없습니다.", error)
        }
    }

    private fun get(url: String): ByteArray {
        val connection = URL(url).openConnection() as HttpURLConnection
        connection.connectTimeout = 15_000
        connection.readTimeout = 60_000
        connection.useCaches = false
        try {
            check(connection.responseCode == 200) { "응답 ${connection.responseCode}" }
            return connection.inputStream.use { it.readBytes() }
        } finally {
            connection.disconnect()
        }
    }
}

/** 설치 결과를 받는다. 안드로이드가 사용자 확인을 요구하면 확인 화면을 띄운다. */
class UpdateReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val confirm = (if (Build.VERSION.SDK_INT >= 33) {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                } else {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT)
                }) ?: return
                confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                if (MainActivity.visible) {
                    context.startActivity(confirm)
                } else {
                    Updater.notify(context, context.getString(R.string.update_tap), Updater.openIntent(context))
                }
            }
            PackageInstaller.STATUS_SUCCESS -> Log.i("Updater", "업데이트를 설치했습니다.")
            else -> Log.w("Updater", "업데이트 실패: ${intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)}")
        }
    }
}
