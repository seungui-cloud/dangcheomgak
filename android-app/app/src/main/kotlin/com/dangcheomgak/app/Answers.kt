package com.dangcheomgak.app

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.net.Uri
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject

/** 정답 하나: 이름표(예: 퀴즈 정답)와 답. choice는 객관식·OX라 복사하지 않고 고를 답만 보여 준다. */
data class Answer(val label: String, val text: String, val choice: Boolean = false)

/** 주소를 비교할 수 있게 다듬는다: #뒤와 끝의 /를 뺀다. */
private fun normalize(url: String) = url.substringBefore('#').trimEnd('/')

/**
 * 이 주소를 응모·공고·정답 입력 주소로 쓰는 이벤트들의 정답.
 * 정답에 따로 주소가 있으면 그 주소에서만 보인다.
 */
fun answersFor(events: List<JSONObject>, url: Uri): List<Answer> {
    val here = normalize(url.toString())
    return events.flatMap { event ->
        val answers = event.optJSONArray("answers") ?: return@flatMap emptyList()
        val pages = listOfNotNull(
            event.optString("url"),
            event.optString("applyUrl").ifEmpty { null },
            event.optJSONObject("auto")?.optJSONObject("recipe")?.optString("url")?.ifEmpty { null },
        ).map(::normalize)
        List(answers.length(), answers::getJSONObject).filter { answer ->
            val own = answer.optString("url").ifEmpty { null }
            if (own != null) normalize(own) == here else here in pages
        }.map { Answer(it.getString("label"), it.getString("text"), it.optBoolean("choice")) }
    }.distinct()
}

/**
 * 웹페이지 아래에 떠 있는 정답 창. 설문을 가리지 않도록 정답을 한 번에 하나만 보여 준다.
 * 주관식은 '복사'를 누르면 복사하고 다음 정답으로, 객관식은 답만 보여 주고 '다음'으로 넘어간다.
 * 마지막 정답 뒤에는 한 줄만 남겨 처음부터 다시 볼 수 있게 한다. 정답이 없으면 숨긴다.
 */
fun LinearLayout.showAnswers(answers: List<Answer>) {
    visibility = if (answers.isEmpty()) View.GONE else View.VISIBLE
    if (answers.isEmpty()) return removeAllViews()
    val dp = { value: Int -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt() }
    var index = 0

    fun button(text: String, onClick: () -> Unit) = Button(context, null, 0, R.style.BarButton).apply {
        this.text = text
        minWidth = dp(64)
        setOnClickListener { onClick() }
    }

    fun render() {
        removeAllViews()
        val row = LinearLayout(context).apply { gravity = Gravity.CENTER_VERTICAL }
        if (index >= answers.size) {
            row.addView(
                TextView(context).apply {
                    setText(R.string.answers_done)
                    setTextColor(context.getColor(R.color.ink))
                    textSize = 14f
                },
                LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f),
            )
            row.addView(button(context.getString(R.string.answers_again)) { index = 0; render() })
            addView(row)
            return
        }
        val answer = answers[index]
        val texts = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, dp(4), 0, dp(4))
            addView(TextView(context).apply {
                text = context.getString(R.string.answers_progress, index + 1, answers.size, answer.label)
                setTextColor(context.getColor(R.color.ink))
                alpha = 0.75f
                textSize = 12f
                maxLines = 1
                ellipsize = android.text.TextUtils.TruncateAt.END
            })
            addView(TextView(context).apply {
                text = answer.text
                setTextColor(context.getColor(R.color.ink))
                textSize = 17f
                setTypeface(typeface, android.graphics.Typeface.BOLD)
                maxLines = 2
                ellipsize = android.text.TextUtils.TruncateAt.END
                accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
            })
        }
        if (index > 0) {
            row.addView(
                button("‹") { index -= 1; render() }.apply {
                    minWidth = dp(40)
                    contentDescription = context.getString(R.string.answers_previous)
                },
            )
        }
        row.addView(texts, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        if (answer.choice) {
            row.addView(button(context.getString(R.string.answers_next)) { index += 1; render() })
        } else {
            row.addView(
                button(context.getString(R.string.copy)) {
                    copy(context, answer)
                    index += 1
                    render()
                }.apply { contentDescription = context.getString(R.string.copy_answer, answer.label) },
            )
        }
        addView(row)
    }
    render()
}

private fun copy(context: Context, answer: Answer) {
    val clipboard = context.getSystemService(ClipboardManager::class.java)
    clipboard.setPrimaryClip(ClipData.newPlainText(answer.label, answer.text))
    Toast.makeText(context, context.getString(R.string.copied, answer.label), Toast.LENGTH_SHORT).show()
}
