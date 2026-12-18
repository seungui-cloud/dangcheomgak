import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.dangcheomgak.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.dangcheomgak.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 10
        versionName = "0.7.0"
        // 개발 서버로 시험할 때: ./gradlew assembleDebug -PsiteUrl=http://localhost:3210
        val siteUrl = providers.gradleProperty("siteUrl").getOrElse("https://dangcheomgak.vercel.app")
        buildConfigField("String", "SITE_URL", "\"$siteUrl\"")
        // 카카오 디벨로퍼스의 네이티브 앱 키. local.properties에 kakao.nativeKey=... 로 넣는다.
        // 없으면 카카오톡 로그인 대신 웹 로그인 화면을 쓴다.
        val localProperties = Properties().apply {
            rootProject.file("local.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) }
        }
        val kakaoKey = providers.gradleProperty("kakaoNativeKey").orNull ?: localProperties.getProperty("kakao.nativeKey", "")
        require(kakaoKey.matches(Regex("[0-9a-f]*"))) { "kakao.nativeKey 형식이 맞지 않습니다." }
        buildConfigField("String", "KAKAO_NATIVE_KEY", "\"$kakaoKey\"")
        // Play 스토어용으로 만들 때는 -PplayStore 를 붙여 스스로 업데이트하는 기능을 끈다(스토어 정책).
        val selfUpdate = !providers.gradleProperty("playStore").isPresent
        buildConfigField("boolean", "SELF_UPDATE", selfUpdate.toString())
    }
    buildFeatures {
        buildConfig = true
        viewBinding = true
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // 스토어에 올리기 전까지 쓰는 시험용 서명이다. 올릴 때는 전용 키로 바꿔야 한다.
            signingConfig = signingConfigs.getByName("debug")
        }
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
}
