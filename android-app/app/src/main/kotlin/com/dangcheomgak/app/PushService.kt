package com.dangcheomgak.app

import android.util.Log
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import org.json.JSONArray

/**
 * 새 이벤트 푸시(FCM). 서버가 이벤트를 새로 올리면 new-events 주제로 data 메시지를 보낸다.
 * 알림은 앱이 직접 띄운다. 한 시간마다 확인하는 NewEventsWorker와 같은 '본 이벤트' 목록을 써서, 같은 이벤트를 두 번 알리지 않는다.
 * 기기 토큰은 서버에 보내지 않는다. 주제 구독만 쓴다.
 */
class PushService : FirebaseMessagingService() {
    override fun onMessageReceived(message: RemoteMessage) {
        val events = runCatching { JSONArray(message.data["events"] ?: return) }
            .onFailure { Log.w(TAG, "푸시 내용을 읽지 못했습니다.", it) }
            .getOrNull() ?: return
        // 밤에 온 푸시는 버린다. '본 이벤트'로 넘기지 않으니 아침 첫 확인(NewEventsWorker) 때 알린다.
        if (NewEventsWorker.isQuietHours()) return
        val store = Store(applicationContext)
        // 설치 뒤 한 번도 목록을 받지 않았으면 NewEventsWorker가 처음 받을 때 기준을 잡는다. 그 전에 온 푸시는 그대로 알린다.
        val known = store.known.orEmpty()
        val fresh = (0 until events.length()).map { events.getJSONObject(it) }.filter { it.optString("id") !in known }
        if (fresh.isEmpty()) return
        if (store.known != null) store.known = known + fresh.map { it.getString("id") }
        NewEventsWorker.notifyNewEvents(applicationContext, fresh.map { it.optString("title") })
    }

    // 주제로만 보내므로 토큰은 쓰지 않는다.
    override fun onNewToken(token: String) = Unit

    companion object {
        const val TOPIC = "new-events"
        private const val TAG = "PushService"
    }
}
