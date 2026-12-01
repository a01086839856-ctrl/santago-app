// SFR-011 AI 산행 안내 (윤태현)
// 일정 상세 화면에 들어가는 카드. AI가 처음 만들 때는 몇 초 걸리므로
// 화면의 다른 부분은 먼저 보여 주고 이 카드만 나중에 채운다(Suspense).
import { Suspense } from "react";
import { getOrCreateAiGuide } from "@/lib/ai/guide";

async function GuideContent({ scheduleId }: { scheduleId: number }) {
  const result = await getOrCreateAiGuide(scheduleId);

  if (!result.ok) {
    return (
      <p className="rounded-xl bg-gray-50 p-4 text-lg text-gray-600">
        {result.reason === "not-configured"
          ? "AI 안내 설정이 아직 완료되지 않았어요."
          : "AI 안내를 지금은 불러오지 못했어요. 잠시 후 새로고침해 주세요."}
      </p>
    );
  }

  const { guide } = result;
  return (
    <div className="space-y-5 text-lg">
      {guide.summary && <p className="leading-relaxed">{guide.summary}</p>}
      <div>
        <h3 className="mb-2 text-xl font-bold">🎒 준비물</h3>
        <ul className="list-disc space-y-1 pl-6">
          {guide.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 text-xl font-bold">⚠️ 주의사항</h3>
        <ul className="list-disc space-y-1 pl-6">
          {guide.cautions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="text-base text-gray-500">
        AI(Claude, AWS Bedrock)가 산행 정보를 바탕으로 만든 안내예요. 날씨 예보는 따로 확인하세요.
      </p>
    </div>
  );
}

export default function AiHikeGuide({ scheduleId }: { scheduleId: number }) {
  return (
    <section className="rounded-2xl border border-green-200 bg-green-50/40 p-6">
      <h2 className="mb-5 text-2xl font-bold">AI 산행 안내</h2>
      <Suspense
        fallback={
          <p className="animate-pulse text-lg text-gray-600">
            AI가 이 산행에 맞는 준비물과 주의사항을 정리하고 있어요…
          </p>
        }
      >
        <GuideContent scheduleId={scheduleId} />
      </Suspense>
    </section>
  );
}
