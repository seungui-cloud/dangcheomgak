package com.dangcheomgak.app

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.util.Log
import android.webkit.MimeTypeMap
import android.webkit.ValueCallback
import android.webkit.WebChromeClient.FileChooserParams
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts

/**
 * 이벤트 페이지의 사진·파일 첨부 창. 액티비티의 속성으로 만든다(결과 받기를 시작 전에 등록해야 한다).
 *
 * WebView 기본(FileChooserParams.createIntent)은 accept의 첫 값만 형식으로 쓴다. 네이버 폼처럼
 * '.jpg'로 적힌 칸은 받을 앱이 없어 앱이 꺼지고, 'image/jpg'(정식은 image/jpeg)는 사진 선택 창에 사진이 하나도 안 보인다.
 * 그래서 확장자와 흔한 잘못된 표기를 정식 형식으로 고쳐 모두 넘긴다.
 */
class FileChooser(activity: ComponentActivity) {
    private var callback: ValueCallback<Array<Uri>>? = null
    private val launcher = activity.registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        callback?.onReceiveValue(picked(result.resultCode, result.data))
        callback = null
    }

    fun show(callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
        this.callback?.onReceiveValue(null)
        this.callback = callback
        val multiple = params.mode == FileChooserParams.MODE_OPEN_MULTIPLE
        val types = params.acceptTypes.flatMap { it.split(",") }.mapNotNull(::mimeOf).distinct()
        try {
            launcher.launch(intentFor(types, multiple))
        } catch (error: ActivityNotFoundException) {
            Log.w(TAG, "이 형식을 고를 앱이 없어 모든 파일로 엽니다: $types", error)
            try {
                launcher.launch(intentFor(emptyList(), multiple))
            } catch (again: ActivityNotFoundException) {
                Log.w(TAG, "파일을 고를 앱이 없습니다", again)
                this.callback = null
                callback.onReceiveValue(null)
            }
        }
        return true
    }

    private fun intentFor(types: List<String>, multiple: Boolean): Intent {
        val intent = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
        when {
            types.isEmpty() || "*/*" in types -> intent.type = "*/*"
            types.size == 1 -> intent.type = types[0]
            else -> {
                intent.type = if (types.all { it.startsWith("image/") }) "image/*" else "*/*"
                intent.putExtra(Intent.EXTRA_MIME_TYPES, types.toTypedArray())
            }
        }
        if (multiple) intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
        return intent
    }

    private fun picked(resultCode: Int, data: Intent?): Array<Uri>? {
        if (resultCode != Activity.RESULT_OK || data == null) return null
        val clip = data.clipData
        if (clip != null && clip.itemCount > 0) return Array(clip.itemCount) { clip.getItemAt(it).uri }
        return data.data?.let { arrayOf(it) }
    }
}

/** accept의 한 값(.jpg, image/jpg 같은 것)을 정식 형식으로 바꾼다. 모르는 값은 버린다. */
internal fun mimeOf(accept: String): String? {
    val type = accept.trim().lowercase()
    return when {
        type.isEmpty() -> null
        type == "image/jpg" || type == "image/pjpeg" -> "image/jpeg"
        '/' in type -> type
        type.startsWith('.') -> when (val ext = type.drop(1)) {
            "jpg", "jpeg", "jfif" -> "image/jpeg"
            "heic" -> "image/heic"
            else -> MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext)
        }
        else -> null
    }
}
