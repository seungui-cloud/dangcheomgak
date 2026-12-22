package com.dangcheomgak.app

import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

/**
 * 테스터 코드. 맞는 코드를 넣은 휴대폰은 광고 없이 쓴다.
 * 코드는 서버에만 있고, 휴대폰에는 서버가 준 토큰만 저장한다(Store.testerToken).
 * 화면을 그리는 스레드에서 부르면 안 된다. 연결하지 못하면 예외를 던진다.
 */
object Tester {
    /** 맞는 코드면 토큰, 틀리면 null */
    fun redeem(code: String): String? {
        val result = post(JSONObject().put("code", code))
        return if (result.optBoolean("valid")) result.getString("token") else null
    }

    /** 서버가 코드를 바꾸거나 지웠으면 false */
    fun stillValid(token: String) = post(JSONObject().put("token", token)).optBoolean("valid")

    private fun post(body: JSONObject): JSONObject {
        val connection = URL("${BuildConfig.SITE_URL}/api/tester-code").openConnection() as HttpURLConnection
        connection.connectTimeout = 10_000
        connection.readTimeout = 10_000
        connection.useCaches = false
        connection.requestMethod = "POST"
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json")
        try {
            connection.outputStream.use { it.write(body.toString().toByteArray()) }
            check(connection.responseCode == 200) { "테스터 코드 응답 ${connection.responseCode}" }
            return JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
        } finally {
            connection.disconnect()
        }
    }
}
