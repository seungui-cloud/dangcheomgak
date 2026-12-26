import java.util.Properties

/** Google이 공개한 AdMob 시험용 ID. 수익이 나지 않고, 눌러도 괜찮다. */
val ADMOB_TEST_APP_ID = "ca-app-pub-3940256099942544~3347511713"
val ADMOB_TEST_REWARDED_ID = "ca-app-pub-3940256099942544/5224354917"

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    // 새 이벤트 푸시(FCM). app/google-services.json을 읽는다.
    id("com.google.gms.google-services")
}

android {
    namespace = "com.dangcheomgak.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.dangcheomgak.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 24
        versionName = "0.9.0"
        // 개발 서버로 시험할 때: ./gradlew assembleDebug -PsiteUrl=http://localhost:3210
        val siteUrl = providers.gradleProperty("siteUrl").getOrElse("https://dangcheomgak.vercel.app")
        buildConfigField("String", "SITE_URL", "\"$siteUrl\"")
        // 시험용으로 WebView 디버깅을 켤 때만 -PwebDebug=on. 배포 빌드에는 넣지 않는다.
        buildConfigField("boolean", "WEB_DEBUG", "${providers.gradleProperty("webDebug").getOrElse("off") == "on"}")
        // 카카오 디벨로퍼스의 네이티브 앱 키. local.properties에 kakao.nativeKey=... 로 넣는다.
        // 없으면 카카오톡 로그인 대신 웹 로그인 화면을 쓴다.
        val localProperties = Properties().apply {
            rootProject.file("local.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) }
        }
        val kakaoKey = providers.gradleProperty("kakaoNativeKey").orNull ?: localProperties.getProperty("kakao.nativeKey", "")
        require(kakaoKey.matches(Regex("[0-9a-f]*"))) { "kakao.nativeKey 형식이 맞지 않습니다." }
        buildConfigField("String", "KAKAO_NATIVE_KEY", "\"$kakaoKey\"")
        // AdMob 앱 ID와 자동 응모 전 보상형 광고 단위 ID. local.properties에 admob.appId=..., admob.rewardedId=... 로 넣는다.
        // 없으면 Google 시험용 광고가 나온다. 디버그 빌드는 언제나 시험용 광고를 쓴다(내 광고를 직접 보면 계정이 정지될 수 있다).
        // 운영자 폰에서 광고 흐름을 시험할 때는 -PtestAds=on으로 시험용 광고를 쓴다.
        val testAds = providers.gradleProperty("testAds").getOrElse("off") == "on"
        val admobAppId = if (testAds) ADMOB_TEST_APP_ID else localProperties.getProperty("admob.appId", ADMOB_TEST_APP_ID)
        val admobRewardedId = if (testAds) ADMOB_TEST_REWARDED_ID else localProperties.getProperty("admob.rewardedId", ADMOB_TEST_REWARDED_ID)
        require(admobAppId.matches(Regex("ca-app-pub-[0-9]+~[0-9]+"))) { "admob.appId 형식이 맞지 않습니다." }
        require(admobRewardedId.matches(Regex("ca-app-pub-[0-9]+/[0-9]+"))) { "admob.rewardedId 형식이 맞지 않습니다." }
        // 지인 테스트용 광고 없는 빌드: ./gradlew bundlePlayRelease -Pads=off
        val ads = providers.gradleProperty("ads").getOrElse("on")
        require(ads in listOf("on", "off")) { "ads는 on 또는 off로 정합니다." }
        buildConfigField("boolean", "ADS", "${ads == "on"}")
        if (ads == "off") versionNameSuffix = "-noads"
        manifestPlaceholders["admobAppId"] = admobAppId
        buildConfigField("String", "ADMOB_REWARDED_ID", "\"$admobRewardedId\"")
    }

    /**
     * site: 당첨각 사이트에서 받는 APK. 사이트의 새 버전으로 스스로 업데이트한다. 지금까지와 같은 서명 키를 써야 업데이트된다.
     * play: Google Play에 올리는 AAB. Play 정책상 스스로 업데이트하지 않고, 설치 권한도 없다. 업데이트는 Play가 한다.
     */
    flavorDimensions += "store"
    productFlavors {
        create("site") {
            dimension = "store"
            buildConfigField("boolean", "SELF_UPDATE", "true")
        }
        create("play") {
            dimension = "store"
            buildConfigField("boolean", "SELF_UPDATE", "false")
        }
    }

    /**
     * Play 업로드 키. 키 파일은 저장소 밖 ~/.dangcheomgak-keys/upload.jks(-PuploadKeystore=경로 로 바꿀 수 있다),
     * 비밀번호는 macOS 키체인의 "dangcheomgak-upload" 항목에 둔다. 저장소에는 아무것도 남기지 않는다.
     * Play용 릴리스를 만들 때만 키체인을 읽는다.
     */
    val buildsPlayRelease = gradle.startParameter.taskNames.any { it.contains("PlayRelease", ignoreCase = true) }
    signingConfigs {
        if (buildsPlayRelease) {
            val keystore = providers.gradleProperty("uploadKeystore")
                .getOrElse("${System.getProperty("user.home")}/.dangcheomgak-keys/upload.jks")
            val password = providers.exec {
                commandLine("security", "find-generic-password", "-s", "dangcheomgak-upload", "-a", "upload", "-w")
            }.standardOutput.asText.get().trim()
            create("upload") {
                storeFile = file(keystore)
                storePassword = password
                keyAlias = "upload"
                keyPassword = password
            }
        }
    }
    buildFeatures {
        buildConfig = true
        viewBinding = true
    }
    buildTypes {
        debug {
            manifestPlaceholders["admobAppId"] = ADMOB_TEST_APP_ID
            buildConfigField("String", "ADMOB_REWARDED_ID", "\"$ADMOB_TEST_REWARDED_ID\"")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // 서명 키는 빌드 변형(site/play)마다 정한다. 여기서 정하면 그쪽 설정을 덮어쓴다.
        }
    }
    productFlavors {
        // 사이트용 APK는 처음부터 이 컴퓨터의 시험용 키로 서명해 왔다. 키를 바꾸면 이미 설치한 휴대폰이 업데이트를 받지 못한다.
        getByName("site") { signingConfig = signingConfigs.getByName("debug") }
        getByName("play") { signingConfig = signingConfigs.findByName("upload") }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions.jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
}

/** 확인 화면과 입력 코드는 확장 프로그램 것을 그대로 쓴다. platform.js만 앱 전용이다. */
abstract class CopyShared : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val extension: DirectoryProperty

    @get:OutputDirectory
    abstract val output: DirectoryProperty

    @TaskAction
    fun copy() {
        val names = listOf("apply.html", "apply.css", "popup.css", "apply.js", "autofill.js", "recipe-runner.js")
        for (name in names) {
            val text = extension.file(name).get().asFile.readText()
            val result = if (name == "apply.html") text.lines().filterNot { "config.js" in it }.joinToString("\n") else text
            output.file(name).get().asFile.writeText(result)
        }
    }
}

val copyShared = tasks.register<CopyShared>("copyShared") {
    extension.set(rootProject.layout.projectDirectory.dir("../extension"))
}
androidComponents.onVariants { variant ->
    variant.sources.assets?.addGeneratedSourceDirectory(copyShared, CopyShared::output)
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.11.0")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("androidx.work:work-runtime:2.9.1")
    implementation("com.kakao.sdk:v2-user:2.26.0")
    implementation("com.google.android.gms:play-services-ads:25.6.0")
    implementation(platform("com.google.firebase:firebase-bom:33.7.0"))
    implementation("com.google.firebase:firebase-messaging")
    // Play에서 받은 앱만 Google Play 인앱 업데이트를 쓴다(src/play/.../PlayUpdate.kt).
    add("playImplementation", "com.google.android.play:app-update:2.1.0")
}
