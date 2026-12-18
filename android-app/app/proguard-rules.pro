# 카카오 SDK 권장 규칙. 빠지면 축소 빌드에서 앱이 켜지자마자 멈춘다.
-keep class com.kakao.sdk.**.model.* { <fields>; }
-keep class * extends com.google.gson.TypeAdapter
-keepattributes Signature, InnerClasses, EnclosingMethod, *Annotation*

# Retrofit(카카오 SDK 내부)을 R8 전체 모드에서 쓰기 위한 규칙
-if interface * { @retrofit2.http.* <methods>; }
-keep,allowobfuscation interface <1>
-keep,allowobfuscation,allowshrinking interface retrofit2.Call
-keep,allowobfuscation,allowshrinking class retrofit2.Response
-keep,allowobfuscation,allowshrinking class kotlin.coroutines.Continuation

# OkHttp의 선택 기능. 안드로이드 기본 TLS를 쓰므로 없어도 된다.
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
