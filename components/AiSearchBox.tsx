// SFR-012 AI 자연어 일정 검색 입력창 + "AI가 이해한 조건" 안내 (윤태현)
// 일반 폼(GET)이라 자바스크립트 없이도 동작한다.
import Link from "next/link";
import { DIFFICULTIES, REGIONS } from "@/types";

type Props = {
  q?: string;
  region?: string;
  difficulty?: string;
  from?: string;
  to?: string;
  failed?: boolean;
};

function shortDate(value: string) {
  const [, month, day] = value.split("-");
  return `${Number(month)}월 ${Number(day)}일`;
}

export default function AiSearchBox({ q, region, difficulty, from, to, failed }: Props) {
  const understood = [
    region && region in REGIONS ? REGIONS[region as keyof typeof REGIONS] : null,
    difficulty && difficulty in DIFFICULTIES
      ? DIFFICULTIES[difficulty as keyof typeof DIFFICULTIES]
      : null,
    from && to ? (from === to ? shortDate(from) : `${shortDate(from)} ~ ${shortDate(to)}`) : null,
    from && !to ? `${shortDate(from)}부터` : null,
    !from && to ? `${shortDate(to)}까지` : null,
  ].filter(Boolean);

  return (
    <section className="rounded-2xl border border-green-200 bg-green-50/40 p-5">
      <form action="/api/ai/search" method="get" className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="ai-search" className="sr-only">
          AI 검색
        </label>
        <input
          id="ai-search"
          name="q"
          defaultValue={q}
          maxLength={100}
          placeholder="예: 이번 주말 경상도 쉬운 산"
          className="min-h-12 flex-1 rounded-xl border border-gray-300 bg-white px-4 text-lg"
        />
        <button
          type="submit"
          className="min-h-12 rounded-xl bg-green-700 px-6 text-lg font-bold text-white hover:bg-green-800"
        >
          AI로 찾기
        </button>
      </form>

      {q && failed && (
        <p role="alert" className="mt-3 text-lg text-red-800">
          “{q}”를 이해하지 못했어요. 아래 지역·난이도·날짜 필터로 찾아 주세요.
        </p>
      )}
      {q && !failed && (
        <p className="mt-3 text-lg text-gray-700">
          “{q}” → AI가 이렇게 찾았어요:{" "}
          <strong>{understood.length > 0 ? understood.join(" · ") : "조건 없음(전체 일정)"}</strong>{" "}
          <Link href="/schedules" className="ml-1 inline-flex min-h-12 items-center text-green-800 underline">
            조건 지우기
          </Link>
        </p>
      )}
    </section>
  );
}
