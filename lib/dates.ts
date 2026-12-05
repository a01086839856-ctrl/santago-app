// 날짜 공용 함수

// 오늘 날짜를 YYYY-MM-DD 형식으로 반환 (한국 시간 기준)
export function getTodayInKorea(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// "2026-12-11" → "12/11(금)" (카드처럼 좁은 곳에 쓰는 짧은 날짜)
export function formatShortDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${month}/${day}(${weekday})`;
}
