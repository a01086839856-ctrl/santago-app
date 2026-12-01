// SFR-012 AI 자연어 일정 검색 (윤태현)
// - "이번 주말 경상도 쉬운 산" 같은 문장을 AI가 지역·난이도·날짜 범위 조건(JSON)으로 바꾼다.
// - 일정 자체는 AI가 고르지 않는다. 조건만 뽑고, 실제 검색은 DB(getSchedules)가 한다.
// - AI가 준 값은 허용된 코드·날짜 형식인지 서버에서 다시 확인하고, 틀린 값은 버린다.
import { getTodayInKorea } from "@/lib/dates";
import { DIFFICULTIES, REGIONS, type Difficulty, type Region } from "@/types";
import { askBedrock, extractJson, isBedrockConfigured } from "@/lib/ai/bedrock";

export type AiSearchCondition = {
  region?: Region;
  difficulty?: Difficulty;
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
};

export const MAX_QUERY_LENGTH = 100;

function weekdayInKorea(): string {
  return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", weekday: "long" }).format(
    new Date()
  );
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// AI 답을 검사해서 쓸 수 있는 조건만 남긴다
export function sanitizeCondition(data: Record<string, unknown>): AiSearchCondition {
  const condition: AiSearchCondition = {};
  if (typeof data.region === "string" && data.region in REGIONS) {
    condition.region = data.region as Region;
  }
  if (typeof data.difficulty === "string" && data.difficulty in DIFFICULTIES) {
    condition.difficulty = data.difficulty as Difficulty;
  }
  let from = isDate(data.from) ? data.from : undefined;
  let to = isDate(data.to) ? data.to : undefined;
  if (from && to && from > to) [from, to] = [to, from];
  if (from) condition.from = from;
  if (to) condition.to = to;
  return condition;
}

export type AiSearchResult =
  | { ok: true; condition: AiSearchCondition }
  | { ok: false; reason: "empty" | "not-configured" | "failed" };

export async function parseSearchQuery(query: string): Promise<AiSearchResult> {
  const q = query.trim().slice(0, MAX_QUERY_LENGTH);
  if (!q) return { ok: false, reason: "empty" };
  if (!isBedrockConfigured()) return { ok: false, reason: "not-configured" };

  const regionList = Object.entries(REGIONS)
    .map(([code, name]) => `${code}(${name})`)
    .join(", ");
  const difficultyList = Object.entries(DIFFICULTIES)
    .map(([code, name]) => `${code}(${name})`)
    .join(", ");

  const system = `너는 산행 버스 예약 사이트의 검색 도우미야. 사용자의 문장을 검색 조건 JSON으로 바꿔.
오늘은 ${getTodayInKorea()} (${weekdayInKorea()})이고, 시간대는 한국이야.
- region: ${regionList} 중 하나의 코드. 도·시·산 이름으로 판단해(예: 부산·경남·울산·대구·경북 → GYEONGSANG). 모르면 null.
- difficulty: ${difficultyList} 중 하나의 코드. "쉬운, 가볍게, 초보" → EASY, "힘든, 험한, 고수" → HARD. 말이 없으면 null.
- from, to: 산행 날짜 범위 "YYYY-MM-DD". "이번 주말"이면 이번 주 토요일~일요일, "다음 달"이면 그 달 1일~말일, 하루면 from과 to가 같아. 날짜 말이 없으면 둘 다 null.
- 산 이름 자체로 검색하는 기능은 없어. 산 이름이 나오면 그 산의 지역으로만 바꿔.
JSON만 답해. 예: {"region":"GYEONGSANG","difficulty":"EASY","from":"2026-12-12","to":"2026-12-13"}`;

  try {
    const text = await askBedrock({
      system,
      prompt: `검색 문장: ${q}`,
      maxTokens: 200,
      temperature: 0,
    });
    const condition = sanitizeCondition(extractJson(text) as Record<string, unknown>);
    return { ok: true, condition };
  } catch (error) {
    console.error("[AI 검색 실패]", error);
    return { ok: false, reason: "failed" };
  }
}
