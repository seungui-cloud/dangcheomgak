package com.dangcheomgak.app

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequest
import androidx.work.WorkManager
import com.google.firebase.messaging.FirebaseMessaging
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.time.LocalTime
import java.time.ZoneId
import java.util.concurrent.TimeUnit

/** 한 시간마다 공개 이벤트 목록을 읽고, 처음 보는 이벤트가 있으면 알린다. */
class NewEventsWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val events = try {
            fetchEvents()
        } catch (error: Exception) {
            Log.w(TAG, "새 이벤트를 확인하지 못했습니다.", error)
            return Result.retry()
        }
        val store = Store(applicationContext)
        val known = store.known
        // 밤에는 알리지 않는다. '본 이벤트'도 넘기지 않아서, 아침 첫 확인 때 밤사이 올라온 이벤트를 한꺼번에 알린다.
        if (known != null && isQuietHours()) return Result.success()
        store.known = events.map { it.getString("id") }.toSet()
        // 설치 직후에는 알리지 않는다.
        val fresh = if (known == null) emptyList() else events.filter { it.getString("id") !in known }
        if (fresh.isNotEmpty()) notifyNewEvents(applicationContext, fresh.map { it.getString("title") })
        updateInBackground()
        return Result.success()
    }

    /** 앱을 쓰지 않을 때 새 버전을 받아 둔다. 설치 확인이 필요하면 알림으로 알린다. */
    private fun updateInBackground() {
        val context = applicationContext
        // 앱을 쓰는 중이면 앱이 직접 묻는다.
        if (!BuildConfig.SELF_UPDATE || MainActivity.visible || !Updater.dueForCheck(context)) return
        try {
            val release = Updater.latest(context) ?: return
            if (Updater.canInstall(context)) {
                Updater.install(context, release)
            } else if (!Updater.isSnoozed(context, release) && !isQuietHours()) {
                Updater.notify(context, context.getString(R.string.update_tap), Updater.openIntent(context))
            }
        } catch (error: Exception) {
            Log.w(TAG, "새 버전을 받지 못했습니다.", error)
        }
    }

    companion object {
        private const val CHANNEL = "new-events"

        /** 알림을 보내지 않는 밤 시간(한국 시각 21시~다음 날 8시). */
        fun isQuietHours(): Boolean {
            val hour = LocalTime.now(ZoneId.of("Asia/Seoul")).hour
            return hour >= 21 || hour < 8
        }

        /** 새 이벤트 알림. 한 시간마다 확인(이 작업)과 푸시(PushService)가 같이 쓴다. */
        fun notifyNewEvents(context: Context, titles: List<String>) {
            val denied = Build.VERSION.SDK_INT >= 33 &&
                context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
            if (denied) return
            val manager = NotificationManagerCompat.from(context)
            manager.createNotificationChannel(
                NotificationChannel(CHANNEL, context.getString(R.string.channel_events), NotificationManager.IMPORTANCE_DEFAULT),
            )
            val open = PendingIntent.getActivity(
                context, 0, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE,
            )
            val text = titles.take(3).joinToString("\n")
            manager.notify(
                1,
                NotificationCompat.Builder(context, CHANNEL)
                    .setSmallIcon(R.drawable.ic_notification)
                    .setContentTitle("새 이벤트 ${titles.size}건이 올라왔어요")
                    .setContentText(titles.first())
                    .setStyle(NotificationCompat.BigTextStyle().bigText(text))
                    .setContentIntent(open)
                    .setAutoCancel(true)
                    .build(),
            )
        }

        fun schedule(context: Context) {
            // 새 이벤트 푸시를 받는다. 앱을 열 때마다 불러도 한 번만 구독된다.
            FirebaseMessaging.getInstance().subscribeToTopic(PushService.TOPIC)
            val request = PeriodicWorkRequest.Builder(NewEventsWorker::class.java, 1, TimeUnit.HOURS)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(context)
                .enqueueUniquePeriodicWork("new-events", ExistingPeriodicWorkPolicy.KEEP, request)
        }
    }
}
