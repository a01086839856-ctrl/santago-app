// SFR-011 AI 산행 안내 (윤태현)
// - 일정 상세의 DB 정보(코스·난이도·날짜·탑승지)만 AI에 주고 준비물·주의사항 안내문을 만든다.
// - 일정마다 한 번 만들어 schedules.aiGuide에 저장하고 다음부터는 저장된 것을 쓴다(비용·속도).
// - 날씨·기온·거리·소요 시간처럼 DB에 없는 숫자는 지어내지 않도록 지시한다.
import { prisma } from "@/lib/db";
import { DIFFICULTIES, REGIONS } from "@/types";
import { askBedrock, extractJson, isBedrockConfigured } from "@/lib/ai/bedrock";

export type AiGuide = {
  summary: string; // 한두 문장 요약
  items: string[]; // 준비물
  cautions: string[]; // 주의사항
};

const SYSTEM = `너는 40~60대 등산객을 돕는 산행 안내 도우미야.
반드시 아래 규칙을 지켜.
1. 사용자가 준 산행 정보만 근거로 써. 날씨 예보, 기온, 강수 확률, 코스 거리, 소요 시간, 일몰 시각, 입장료처럼 주어지지 않은 사실이나 숫자는 절대 지어내지 마.
2. 계절은 산행 날짜의 달로만 판단해(예: 12월이면 겨울). 그 계절에 일반적으로 필요한 준비는 써도 돼.
3. 쉬운 말로 짧게 써. 한 항목은 한 문장, 30자 안팎.
4. 아래 JSON 형식으로만 답해. 다른 말은 붙이지 마.
{"summary":"이 산행을 한두 문장으로 요약","items":["준비물 5~8개"],"cautions":["주의사항 4~6개"]}`;

function cleanList(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim() !== "")
    .map((item) => item.trim().slice(0, 120))
    .slice(0, max);
}

export function parseAiGuide(raw: string | null | undefined): AiGuide | null {
  if (!raw) return null;
  try {
    const data = extractJson(raw) as Record<string, unknown>;
    const guide: AiGuide = {
      summary: typeof data.summary === "string" ? data.summary.trim().slice(0, 300) : "",
      items: cleanList(data.items, 10),
      cautions: cleanList(data.cautions, 8),
    };
    return guide.items.length > 0 && guide.cautions.length > 0 ? guide : null;
  } catch {
    return null;
  }
}

export type GuideResult =
  | { ok: true; guide: AiGuide; createdAt: Date }
  | { ok: false; reason: "not-found" | "not-configured" | "failed" };

// 저장된 안내문이 있으면 그것을, 없으면 AI로 만들어 저장하고 돌려준다
export async function getOrCreateAiGuide(scheduleId: number): Promise<GuideResult> {
  const schedule = await prisma.schedule.findUnique({
    where: { id: scheduleId },
    include: { boardingPoints: { orderBy: { sortOrder: "asc" } } },
  });
  if (!schedule) return { ok: false, reason: "not-found" };

  const saved = parseAiGuide(schedule.aiGuide);
  if (saved && schedule.aiGuideAt) return { ok: true, guide: saved, createdAt: schedule.aiGuideAt };

  if (!isBedrockConfigured()) return { ok: false, reason: "not-configured" };

  const hikeDate = schedule.hikeDate.toISOString().slice(0, 10);
  const prompt = [
    "다음 산행에 맞는 준비물과 주의사항을 알려 줘.",
    `- 산행 이름: ${schedule.title}`,
    `- 산: ${schedule.mountain} (${REGIONS[schedule.region]})`,
    `- 난이도: ${DIFFICULTIES[schedule.difficulty]}`,
    `- 산행 날짜: ${hikeDate} (${Number(hikeDate.slice(5, 7))}월)`,
    `- 코스: ${schedule.course}`,
    `- 산행지: ${schedule.destName}`,
    `- 버스 탑승: ${schedule.boardingPoints.map((p) => `${p.name} ${p.boardTime}`).join(", ")} 출발 (부산)`,
  ].join("\n");

  try {
    const text = await askBedrock({ system: SYSTEM, prompt, maxTokens: 900 });
    const guide = parseAiGuide(text);
    if (!guide) throw new Error(`AI 답 형식이 맞지 않습니다: ${text.slice(0, 200)}`);

    const createdAt = new Date();
    await prisma.schedule.update({
      where: { id: schedule.id },
      data: { aiGuide: JSON.stringify(guide), aiGuideAt: createdAt },
    });
    return { ok: true, guide, createdAt };
  } catch (error) {
    console.error("[AI 산행 안내 실패]", error);
    return { ok: false, reason: "failed" };
  }
}
