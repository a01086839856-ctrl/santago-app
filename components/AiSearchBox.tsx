// SFR-012 AI 자연어 일정 검색 입력창 + "AI가 이해한 조건" 안내 (윤태현)
// 일반 폼(GET)이라 자바스크립트 없이도 동작한다.
// 디자인 개편: 흰 카드 검색창 + 딥그린 버튼, 결과 안내는 아래 한 줄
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
    <section>
      <form
        action="/api/ai/search"
        method="get"
        className="flex h-[60px] items-center gap-2 rounded-2xl border border-muted bg-surface pl-4 pr-2 shadow-[0_2px_8px_rgba(26,26,26,0.04)] focus-within:border-primary"
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2D5F3F" strokeWidth="2" strokeLinecap="round" className="shrink-0">
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
        </svg>
        <label htmlFor="ai-search" className="sr-only">
          AI 검색
        </label>
        <input
          id="ai-search"
          name="q"
          defaultValue={q}
          maxLength={100}
          placeholder="예: 이번 주말 쉬운 산"
          className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-sub"
        />
        <button
          type="submit"
          data-ripple
          className="min-h-12 shrink-0 rounded-xl bg-primary px-4 text-[17px] font-bold text-white hover:bg-primary-dark"
        >
          AI로 찾기
        </button>
      </form>

      {q && failed && (
        <p role="alert" className="mt-3 rounded-xl bg-[#FBE3E3] px-4 py-3 text-[17px] text-[#A3242A]">
          “{q}”를 이해하지 못했어요. 아래 지역·난이도·날짜로 찾아 주세요.
        </p>
      )}
      {q && !failed && (
        <p className="mt-3 rounded-xl bg-primary-soft px-4 py-2 text-[17px] text-ink">
          “{q}” → AI가 찾은 조건:{" "}
          <strong>{understood.length > 0 ? understood.join(" · ") : "조건 없음(전체 일정)"}</strong>{" "}
          <Link href="/schedules" className="inline-flex min-h-12 items-center font-semibold text-primary underline">
            조건 지우기
          </Link>
        </p>
      )}
    </section>
  );
}
