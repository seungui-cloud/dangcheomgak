package com.dangcheomgak.app

import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import org.json.JSONObject

/**
 * 이벤트 제보 보상. 관리자가 제보한 이벤트를 등록하고 보상을 주면, 앱이 제보 번호로 물어 광고 없는 기간을 받는다.
 * 화면을 그리는 스레드에서 부르면 안 된다. 연결하지 못하면 예외를 던진다.
 */
object Rewards {
    /** 지금 이어지는 광고 없는 기간이 끝나는 때(밀리초). 없으면 0 */
    fun adFreeUntil(reporter: String): Long {
        val connection = URL("${BuildConfig.SITE_URL}/api/rewards").openConnection() as HttpURLConnection
        connection.connectTimeout = 10_000
        connection.readTimeout = 10_000
        connection.useCaches = false
        connection.requestMethod = "POST"
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json")
        try {
            connection.outputStream.use { it.write(JSONObject().put("reporter", reporter).toString().toByteArray()) }
            check(connection.responseCode == 200) { "보상 응답 ${connection.responseCode}" }
            val body = JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
            return body.optString("adFreeUntil").takeIf { body.has("adFreeUntil") && !body.isNull("adFreeUntil") }
                ?.let { Instant.parse(it).toEpochMilli() } ?: 0
        } finally {
            connection.disconnect()
        }
    }
}
