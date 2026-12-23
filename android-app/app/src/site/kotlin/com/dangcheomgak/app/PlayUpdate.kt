package com.dangcheomgak.app

import androidx.activity.ComponentActivity

/** 사이트용 APK는 Updater가 직접 받아 설치한다. Play 인앱 업데이트(src/play)와 이름만 맞춘 빈 구현. */
@Suppress("UNUSED_PARAMETER")
class PlayUpdate(activity: ComponentActivity) {
    fun startNow(onUnavailable: () -> Unit) = onUnavailable()

    fun checkOnOpen(required: Boolean) = Unit
}
