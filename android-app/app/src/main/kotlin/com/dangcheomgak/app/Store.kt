package com.dangcheomgak.app

import android.content.Context
import androidx.core.content.edit

/** 휴대폰에 남기는 기록. 이벤트 id만 저장하고 개인정보는 저장하지 않는다. */
class Store(context: Context) {
    private val prefs = context.getSharedPreferences("events", Context.MODE_PRIVATE)

    /** 제출을 시도한 이벤트. 중복 응모를 경고할 때 쓴다. */
    fun isSubmitted(id: String) = id in read("submitted")
    fun markSubmitted(key: String) = write("submitted", read("submitted") + key)

    /** 이 이벤트에 제출한 사람들. 나는 "이벤트id", 함께 응모할 사람은 "이벤트id:사람id" */
    fun submittedFor(eventId: String) = read("submitted").filter { it == eventId || it.startsWith("$eventId:") }

    /** 제출을 시도한 모든 응모("이벤트id" 또는 "이벤트id:사람id") */
    val submitted get() = read("submitted")

    /** 접수됐지만 아직 사이트의 응모함에 옮기지 못한 이벤트 */
    val applied get() = read("applied")
    fun addApplied(id: String) = write("applied", applied + id)
    fun removeApplied(id: String) = write("applied", applied - id)

    /** 이미 알고 있는 이벤트. 처음 실행한 상태면 null */
    var known: Set<String>?
        get() = prefs.getStringSet("known", null)?.toSet()
        set(value) = write("known", value.orEmpty())

    var askedNotification
        get() = prefs.getBoolean("askedNotification", false)
        set(value) = prefs.edit { putBoolean("askedNotification", value) }

    /** 테스터 코드를 넣고 받은 토큰. 있으면 광고를 보여 주지 않는다. 코드 자체는 저장하지 않는다. */
    var testerToken: String?
        get() = prefs.getString("testerToken", null)
        set(value) = prefs.edit { if (value == null) remove("testerToken") else putString("testerToken", value) }

    /** 광고를 끝까지 보고 받은 자동 응모 횟수 중 남은 것. 접수된 응모 한 건마다 하나씩 쓴다. */
    var adCredits: Int
        get() = prefs.getInt("adCredits", 0)
        set(value) = prefs.edit { putInt("adCredits", value.coerceAtLeast(0)) }

    /**
     * 이벤트 제보 보상에 쓰는 무작위 제보 번호. 처음 쓸 때 만들고, 이름·연락처와 이어지지 않는다.
     * 이벤트 제보를 보낼 때만 함께 보낸다(sentReport).
     */
    val reporterId: String
        get() = prefs.getString("reporterId", null) ?: java.util.UUID.randomUUID().toString().also { id ->
            prefs.edit { putString("reporterId", id) }
        }

    /**
     * 답변 모음(/api/answers)에서 받은 글을 기억하게 하는 무작위 번호. 제보 번호와 따로 두고, 이름·연락처와 이어지지 않는다.
     * 같은 번호로 다시 물으면 전에 받은 글이 와서, 확인 화면을 다시 열어도 글이 바뀌거나 새로 쓰이지 않는다.
     */
    val answerClaimant: String
        get() = prefs.getString("answerClaimant", null) ?: java.util.UUID.randomUUID().toString().also { id ->
            prefs.edit { putString("answerClaimant", id) }
        }

    /** 이벤트 제보를 보낸 적이 있는지. 있을 때만 보상을 서버에 묻는다. */
    var sentReport
        get() = prefs.getBoolean("sentReport", false)
        set(value) = prefs.edit { putBoolean("sentReport", value) }

    /** 제보 보상으로 광고 없이 쓰는 기간이 끝나는 때(밀리초). 0이면 없다. */
    var adFreeUntil: Long
        get() = prefs.getLong("adFreeUntil", 0)
        set(value) = prefs.edit { putLong("adFreeUntil", value) }

    /** 이미 알려 준 보상의 끝나는 때. 늘어나면 다시 알린다. */
    var adFreeAnnounced: Long
        get() = prefs.getLong("adFreeAnnounced", 0)
        set(value) = prefs.edit { putLong("adFreeAnnounced", value) }

    /** 보상을 마지막으로 서버에 물은 때 */
    var rewardCheckedAt: Long
        get() = prefs.getLong("rewardCheckedAt", 0)
        set(value) = prefs.edit { putLong("rewardCheckedAt", value) }

    private fun read(key: String) = prefs.getStringSet(key, null).orEmpty().toSet()
    private fun write(key: String, value: Set<String>) = prefs.edit { putStringSet(key, value) }
}
