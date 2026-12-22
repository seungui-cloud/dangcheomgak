package com.dangcheomgak.app

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import kotlin.concurrent.thread

/**
 * 자동 응모를 시작하기 전에 보여 주는 보상형 광고. 확인 화면 하나에서 한 번만 보여 준다.
 * 광고를 불러오지 못하거나 보여 주지 못하면 응모를 막지 않고 그대로 진행한다.
 * 광고 없는 빌드(-Pads=off)와 테스터 코드를 넣은 휴대폰에서는 보여 주지 않는다.
 */
class ApplyAd(private val activity: Activity, private val store: Store) {
    private val main = Handler(Looper.getMainLooper())
    private var ad: RewardedAd? = null
    private var loading = false
    /** 광고를 기다리는 응모. 광고가 준비되거나 실패하거나 시간이 지나면 부른다. */
    private var waiting: ((Boolean) -> Unit)? = null
    /** 이 화면에서 광고를 끝까지 봤다. 다른 사람으로 이어서 응모할 때는 다시 보여 주지 않는다. */
    private var watched = false

    /** 이 화면에서 광고를 보여 줄지. 확인 화면이 광고 안내를 띄울지 정할 때도 쓴다. */
    val enabled = BuildConfig.ADS && store.testerToken == null

    /** 누르기 전에 미리 불러 둔다. 광고 SDK 시작은 무거워 다른 스레드에서 한다. */
    fun preload() {
        if (!enabled) return recheckTester()
        thread { MobileAds.initialize(activity.applicationContext) { main.post(::load) } }
    }

    private fun load() {
        if (watched || ad != null || loading || activity.isDestroyed) return
        loading = true
        RewardedAd.load(activity, BuildConfig.ADMOB_REWARDED_ID, AdRequest.Builder().build(), object : RewardedAdLoadCallback() {
            override fun onAdLoaded(loaded: RewardedAd) {
                loading = false
                ad = loaded
                waiting?.let { done -> waiting = null; main.removeCallbacksAndMessages(null); show(done) }
            }

            override fun onAdFailedToLoad(error: LoadAdError) {
                loading = false
                Log.w(TAG, "광고를 불러오지 못했습니다: ${error.code} ${error.message}")
                release()
            }
        })
    }

    /**
     * 광고를 보여 주고, 응모해도 되면 true를 넘긴다.
     * 광고를 끝까지 보지 않고 닫으면 false. 광고가 없으면 기다리지 않고 true.
     */
    fun show(done: (Boolean) -> Unit) {
        if (!enabled || watched || activity.isDestroyed) return done(true)
        val ready = ad
        if (ready == null) {
            if (!loading) return done(true)
            waiting = done
            main.postDelayed({ release() }, WAIT_MILLIS)
            return
        }
        ad = null
        var earned = false
        ready.fullScreenContentCallback = object : FullScreenContentCallback() {
            override fun onAdDismissedFullScreenContent() {
                watched = earned
                // 끝까지 보지 않았으면 다음에 누를 때 보여 줄 광고를 다시 불러 둔다.
                if (!earned) load()
                done(earned)
            }

            override fun onAdFailedToShowFullScreenContent(error: AdError) {
                Log.w(TAG, "광고를 보여 주지 못했습니다: ${error.code} ${error.message}")
                done(true)
            }
        }
        ready.show(activity) { earned = true }
    }

    /**
     * 테스터 코드가 아직 유효한지 서버에 다시 묻는다. 서버에서 코드를 지웠으면 다음 화면부터 광고가 나온다.
     * 연결하지 못하면 그대로 둔다.
     */
    private fun recheckTester() {
        val token = store.testerToken ?: return
        thread {
            runCatching { Tester.stillValid(token) }
                .onSuccess { valid -> if (!valid && store.testerToken == token) store.testerToken = null }
                .onFailure { Log.w(TAG, "테스터 코드를 다시 확인하지 못했습니다.", it) }
        }
    }

    /** 광고를 기다리던 응모를 광고 없이 진행한다. */
    private fun release() {
        main.removeCallbacksAndMessages(null)
        waiting?.let { done -> waiting = null; done(true) }
    }

    private companion object {
        /** 누른 뒤 광고가 아직 오지 않았을 때 기다리는 시간 */
        const val WAIT_MILLIS = 5_000L
    }
}
