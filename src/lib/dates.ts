/** 오늘부터 해당 날짜까지 남은 일수. 날짜가 없으면 null */
export function daysUntil(date: string): number | null {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return null;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(year, month - 1, day) - today) / 86_400_000);
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return "";
  const weekday = "일월화수목금토"[new Date(year, month - 1, day).getDay()];
  return `${month}월 ${day}일(${weekday})`;
}

/** "18:00" → "오후 6시", "09:30" → "오전 9시 30분", "12:00" → "낮 12시", "23:59" → "밤 11시 59분" */
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return "";
  const part = hour < 12 ? "오전" : hour === 12 ? "낮" : hour < 21 ? "오후" : "밤";
  const shown = hour % 12 === 0 ? 12 : hour % 12;
  return `${part} ${shown}시${minute ? ` ${minute}분` : ""}`;
}

/** 마감됐는지. 마감일이 지났거나, 마감일 당일에 마감 시각이 지났으면 마감. 마감일을 모르면 열려 있다고 본다. */
export function isClosed(event: { deadline: string; deadlineTime?: string }, now = new Date()): boolean {
  const days = daysUntil(event.deadline);
  if (days === null || days > 0) return false;
  if (days < 0) return true;
  if (!event.deadlineTime) return false;
  const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return current >= event.deadlineTime;
}
