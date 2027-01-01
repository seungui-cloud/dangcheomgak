package com.dangcheomgak.app

import android.content.Context
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.edit
import com.google.android.play.core.appupdate.AppUpdateInfo
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability

/**
 * Play에서 받은 앱의 업데이트(Google Play 인앱 업데이트).
 * - 필수 업데이트거나 사용자가 업데이트를 누르면: 즉시 업데이트(Play의 전체 화면, 끝나면 앱이 다시 열린다).
 * - 앱을 열 때 새 버전이 있으면: 먼저 공통 카드(Sheet)로 묻는다. Play의 기본 창은 바깥을 누르면 닫혀 그대로 지나가 버려서,
 *   바깥을 눌러도 닫히지 않는 카드로 [업데이트]/[나중에]를 고르게 한다. [업데이트]는 즉시 업데이트(안 되면 유연한 업데이트),
 *   [나중에]나 뒤로 가기는 그 버전을 하루 동안 다시 묻지 않는다. 다 받으면 다시 시작할지도 같은 카드로 묻는다.
 * 인앱 업데이트를 쓸 수 없으면(Play 밖에서 설치 등) false를 돌려주고, 부르는 쪽이 Play의 앱 화면을 연다.
 * 사이트용 APK는 같은 이름의 빈 구현(src/site)을 쓴다.
 */
class PlayUpdate(private val activity: ComponentActivity) {
    private val manager = AppUpdateManagerFactory.create(activity)
    private val launcher: ActivityResultLauncher<IntentSenderRequest> =
        activity.registerForActivityResult(ActivityResultContracts.StartIntentSenderForResult()) {}
    private var asking = false

    private val downloaded = InstallStateUpdatedListener { state ->
        if (state.installStatus() == InstallStatus.DOWNLOADED) askRestart()
    }

    init {
        manager.registerListener(downloaded)
    }

    /** 즉시 업데이트를 시작한다. 할 수 없으면 onUnavailable을 부른다. */
    fun startNow(onUnavailable: () -> Unit) {
        manager.appUpdateInfo
            .addOnSuccessListener { info ->
                val ready = info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE ||
                    info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS
                if (ready && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                    manager.startUpdateFlowForResult(info, launcher, AppUpdateOptions.defaultOptions(AppUpdateType.IMMEDIATE))
                } else {
                    onUnavailable()
                }
            }
            .addOnFailureListener {
                Log.w(TAG, "Play 업데이트를 확인하지 못했습니다.", it)
                onUnavailable()
            }
    }

    /** 앱을 열 때: 받아 둔 업데이트가 있으면 다시 시작을 묻고, 하던 즉시 업데이트는 이어 가고, 새 버전이 있으면 카드로 묻는다. */
    fun checkOnOpen(required: Boolean) {
        manager.appUpdateInfo
            .addOnSuccessListener { info ->
                when {
                    info.installStatus() == InstallStatus.DOWNLOADED -> askRestart()
                    info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS ->
                        manager.startUpdateFlowForResult(info, launcher, AppUpdateOptions.defaultOptions(AppUpdateType.IMMEDIATE))
                    info.updateAvailability() != UpdateAvailability.UPDATE_AVAILABLE -> Unit
                    required && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE) ->
                        manager.startUpdateFlowForResult(info, launcher, AppUpdateOptions.defaultOptions(AppUpdateType.IMMEDIATE))
                    info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE) || info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE) ->
                        offer(info)
                }
            }
            .addOnFailureListener { Log.w(TAG, "Play 업데이트를 확인하지 못했습니다.", it) }
    }

    /** 새 버전이 있다고 묻는다. 하루 안에 [나중에]를 고른 버전이면 묻지 않는다. */
    private fun offer(info: AppUpdateInfo) {
        val code = info.availableVersionCode()
        val prefs = activity.getSharedPreferences("update", Context.MODE_PRIVATE)
        val snoozed = prefs.getInt("playSnoozedVersion", 0) == code && System.currentTimeMillis() < prefs.getLong("playSnoozedUntil", 0)
        if (asking || snoozed || activity.isFinishing) return
        asking = true
        val later = {
            asking = false
            prefs.edit {
                putInt("playSnoozedVersion", code)
                putLong("playSnoozedUntil", System.currentTimeMillis() + SNOOZE_MILLIS)
            }
        }
        Sheet.show(
            activity,
            icon = "🎁",
            title = activity.getString(R.string.update_allow_title),
            message = activity.getString(R.string.update_play_text),
            primary = activity.getString(R.string.update_now),
            onPrimary = {
                asking = false
                val type = if (info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) AppUpdateType.IMMEDIATE else AppUpdateType.FLEXIBLE
                manager.startUpdateFlowForResult(info, launcher, AppUpdateOptions.defaultOptions(type))
            },
            secondary = activity.getString(R.string.later),
            onSecondary = later,
            onDismiss = later,
            closeOnOutsideTap = false,
        )
    }

    private fun askRestart() {
        if (asking || activity.isFinishing) return
        asking = true
        val done = { asking = false }
        Sheet.show(
            activity,
            icon = "✅",
            title = activity.getString(R.string.update_downloaded_title),
            message = activity.getString(R.string.update_downloaded_text),
            primary = activity.getString(R.string.update_restart),
            onPrimary = {
                done()
                manager.completeUpdate()
            },
            secondary = activity.getString(R.string.later),
            onSecondary = done,
            onDismiss = done,
            closeOnOutsideTap = false,
        )
    }

    companion object {
        private const val TAG = "PlayUpdate"
        private const val SNOOZE_MILLIS = 24 * 60 * 60 * 1000L
    }
}
