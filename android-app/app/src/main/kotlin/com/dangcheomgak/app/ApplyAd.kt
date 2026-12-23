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
import org.json.JSONObject
import kotlin.concurrent.thread

/**
 * 자동 응모를 시작하기 전에 보여 주는 보상형 광고.
 * 광고 1번을 끝까지 보면 자동 응모 횟수(Updater.adPerView, 기본 5)를 받고, 접수된 응모 한 건마다 하나씩 쓴다.
 * 남은 횟수가 있으면 광고 없이 응모한다. 실패했거나 접수되지 않은 응모는 횟수를 쓰지 않는다.
 * 광고를 불러오지 못하거나 보여 주지 못하면 그 응모 한 번만 광고 없이 진행한다(횟수는 주지 않는다).
 * 광고 없는 빌드(-Pads=off)와 테스터 코드를 넣은 휴대폰에서는 보여 주지 않는다.
 */
class ApplyAd(private val activity: Activity, private val store: Store) {
    private val main = Handler(Looper.getMainLooper())
    private var ad: RewardedAd? = null
    private var loading = false
    /** 광고를 기다리는 응모. 광고가 준비되거나 실패하거나 시간이 지나면 부른다. */
    private var waiting: ((Boolean) -> Unit)? = null
    /** 이 화면에서 광고를 보여 줄지. 확인 화면이 광고 안내를 띄울지 정할 때도 쓴다. */
    val enabled = BuildConfig.ADS && store.testerToken == null && System.currentTimeMillis() >= store.adFreeUntil

    private var started = false
    /** 누른 뒤 광고를 기다리다 시간이 지나면 광고 없이 진행한다. SDK 시작 알림은 지우지 않도록 따로 둔다. */
    private val timeout = Runnable { release() }

    /** 확인 화면의 안내에 쓰는 지금 상태 */
    fun status(): JSONObject = JSONObject()
        .put("enabled", enabled)
        .put("credits", store.adCredits)
        // 제보 보상으로 광고 없이 쓰는 기간. 확인 화면이 광고 안내 대신 보여 준다.
        .put("adFreeUntil", store.adFreeUntil.takeIf { it > System.currentTimeMillis() } ?: JSONObject.NULL)
        .put("perView", Updater.adPerView(activity))
        .put("promo", Updater.adPromo(activity))

    /** 곧 광고가 필요하면 누르기 전에 미리 불러 둔다. 광고 SDK 시작은 무거워 다른 스레드에서 한다. */
    fun preload() {
        if (!enabled) return recheckTester()
        if (store.adCredits > 1) return
        if (started) return load()
        started = true
        // SDK를 시작하는 동안에도 불러오는 중으로 본다. 그 사이에 누르면 광고를 기다린다.
        loading = true
        thread {
            MobileAds.initialize(activity.applicationContext) {
                main.post {
                    loading = false
                    load()
                }
            }
        }
    }

    /** 접수된 응모 한 건에 횟수 하나를 쓴다. 얼마 남지 않으면 다음 광고를 미리 불러 둔다. */
    fun spend() {
        if (!enabled) return
        store.adCredits -= 1
        preload()
    }

    private fun load() {
        if (ad != null || loading || activity.isDestroyed) return
        loading = true
        RewardedAd.load(activity, BuildConfig.ADMOB_REWARDED_ID, AdRequest.Builder().build(), object : RewardedAdLoadCallback() {
            override fun onAdLoaded(loaded: RewardedAd) {
                loading = false
                ad = loaded
                waiting?.let { done -> waiting = null; main.removeCallbacks(timeout); show(done) }
            }

            override fun onAdFailedToLoad(error: LoadAdError) {
                loading = false
                Log.w(TAG, "광고를 불러오지 못했습니다: ${error.code} ${error.message}")
                release()
            }
        })
    }

    /**
     * 남은 횟수가 없으면 광고를 보여 주고, 응모해도 되면 true를 넘긴다.
     * 광고를 끝까지 보지 않고 닫으면 false. 남은 횟수가 있거나 광고가 없으면 기다리지 않고 true.
     */
    fun show(done: (Boolean) -> Unit) {
        if (!enabled || store.adCredits > 0 || activity.isDestroyed) return done(true)
        if (!started) preload()
        val ready = ad
        if (ready == null) {
            if (!loading) return done(true)
            waiting = done
            main.postDelayed(timeout, WAIT_MILLIS)
            return
        }
        ad = null
        var earned = false
        ready.fullScreenContentCallback = object : FullScreenContentCallback() {
            override fun onAdDismissedFullScreenContent() {
                // 보상은 끝까지 봤을 때만 준다.
                if (earned) store.adCredits = Updater.adPerView(activity)
                // 끝까지 보지 않았으면 다음에 누를 때 보여 줄 광고를 다시 불러 둔다.
                else load()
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
        main.removeCallbacks(timeout)
        waiting?.let { done -> waiting = null; done(true) }
    }

    private companion object {
        /** 누른 뒤 광고가 아직 오지 않았을 때 기다리는 시간 */
        const val WAIT_MILLIS = 5_000L
    }
}
