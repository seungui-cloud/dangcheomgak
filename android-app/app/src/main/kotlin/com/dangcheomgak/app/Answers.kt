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

/** 정답 하나: 이름표(예: 퀴즈 정답)와 붙여 넣을 글자 */
data class Answer(val label: String, val text: String)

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
        }.map { Answer(it.getString("label"), it.getString("text")) }
    }.distinct()
}

/** 이벤트 하나의 정답 전부(자동 응모 중인 이벤트) */
fun answersOf(event: JSONObject): List<Answer> {
    val answers = event.optJSONArray("answers") ?: return emptyList()
    return List(answers.length(), answers::getJSONObject).map { Answer(it.getString("label"), it.getString("text")) }
}

/**
 * 웹페이지 아래에 떠 있는 정답 창. 정답마다 복사 버튼이 있고, 제목을 누르면 접고 편다.
 * 붙여 넣을 칸은 사용자가 고른다. 정답이 없으면 숨긴다.
 */
fun LinearLayout.showAnswers(answers: List<Answer>) {
    removeAllViews()
    visibility = if (answers.isEmpty()) View.GONE else View.VISIBLE
    if (answers.isEmpty()) return
    val dp = { value: Int -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt() }
    val rows = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
    val header = TextView(context).apply {
        text = context.getString(R.string.answers_title, answers.size)
        setTextColor(context.getColor(R.color.ink))
        textSize = 14f
        setTypeface(typeface, android.graphics.Typeface.BOLD)
        minHeight = dp(40)
        gravity = Gravity.CENTER_VERTICAL
        setOnClickListener {
            rows.visibility = if (rows.visibility == View.VISIBLE) View.GONE else View.VISIBLE
            text = context.getString(
                if (rows.visibility == View.VISIBLE) R.string.answers_title else R.string.answers_folded, answers.size,
            )
        }
    }
    addView(header)
    for (answer in answers) {
        val row = LinearLayout(context).apply { gravity = Gravity.CENTER_VERTICAL }
        row.addView(
            TextView(context).apply {
                text = context.getString(R.string.answer_line, answer.label, answer.text)
                setTextColor(context.getColor(R.color.ink))
                textSize = 15f
                maxLines = 3
            },
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f),
        )
        row.addView(
            Button(context, null, 0, R.style.BarButton).apply {
                setText(R.string.copy)
                contentDescription = context.getString(R.string.copy_answer, answer.label)
                setOnClickListener { copy(context, answer) }
            },
        )
        rows.addView(row)
    }
    addView(rows)
}

private fun copy(context: Context, answer: Answer) {
    val clipboard = context.getSystemService(ClipboardManager::class.java)
    clipboard.setPrimaryClip(ClipData.newPlainText(answer.label, answer.text))
    Toast.makeText(context, context.getString(R.string.copied, answer.label), Toast.LENGTH_SHORT).show()
}
