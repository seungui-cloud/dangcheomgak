package com.dangcheomgak.app

import android.app.Activity
import android.app.Dialog
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView

/**
 * 앱의 공통 안내·확인 카드. 아래에서 올라오는 둥근 카드에 그림 글자, 제목, 설명, 강조 한 줄, 버튼 두 개를 둔다.
 * 기본 팝업(AlertDialog) 대신 이것만 쓴다. 모양은 res/layout/sheet.xml에서 한 번에 바꾼다.
 *
 * 버튼을 누르거나 바깥·뒤로 가기로 닫으면 카드가 닫힌다. 어느 버튼도 누르지 않고 닫히면 onDismiss만 부른다.
 * 업데이트 안내처럼 실수로 닫히면 안 되는 카드는 closeOnOutsideTap = false로 바깥을 눌러도 닫히지 않게 한다(뒤로 가기는 닫힌다).
 */
object Sheet {
    fun show(
        activity: Activity,
        icon: String,
        title: CharSequence,
        message: CharSequence,
        primary: CharSequence,
        onPrimary: () -> Unit,
        secondary: CharSequence? = null,
        onSecondary: () -> Unit = {},
        /** 꼭 알아야 할 한 줄(노란 상자). 없으면 숨긴다. */
        note: CharSequence? = null,
        noteIcon: String = "💡",
        onDismiss: () -> Unit = {},
        closeOnOutsideTap: Boolean = true,
    ): Dialog {
        val dialog = Dialog(activity)
        dialog.setCanceledOnTouchOutside(closeOnOutsideTap)
        dialog.setContentView(R.layout.sheet)
        var chosen = false
        dialog.findViewById<TextView>(R.id.icon).text = icon
        dialog.findViewById<TextView>(R.id.title).text = title
        dialog.findViewById<TextView>(R.id.message).text = message
        if (note != null) {
            dialog.findViewById<View>(R.id.note).visibility = View.VISIBLE
            dialog.findViewById<TextView>(R.id.note_icon).text = noteIcon
            dialog.findViewById<TextView>(R.id.note_text).text = note
        }
        dialog.findViewById<Button>(R.id.primary).apply {
            text = primary
            setOnClickListener {
                chosen = true
                dialog.dismiss()
                onPrimary()
            }
        }
        dialog.findViewById<Button>(R.id.secondary).apply {
            if (secondary == null) {
                visibility = View.GONE
            } else {
                text = secondary
                setOnClickListener {
                    chosen = true
                    dialog.dismiss()
                    onSecondary()
                }
            }
        }
        dialog.setOnDismissListener { if (!chosen) onDismiss() }
        dialog.window?.apply {
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT)
            setGravity(Gravity.BOTTOM)
            setWindowAnimations(android.R.style.Animation_InputMethod)
            addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
            setDimAmount(0.45f)
        }
        dialog.show()
        return dialog
    }
}
