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
        versionCode = 1
        versionName = "0.1.0"
        // 개발 서버로 시험할 때: ./gradlew assembleDebug -PsiteUrl=http://localhost:3210
        val siteUrl = providers.gradleProperty("siteUrl").getOrElse("https://dangcheomgak.vercel.app")
        buildConfigField("String", "SITE_URL", "\"$siteUrl\"")
    }
    buildFeatures {
        buildConfig = true
        viewBinding = true
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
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
}
