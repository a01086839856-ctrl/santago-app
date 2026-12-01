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
