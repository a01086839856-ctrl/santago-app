import Link from "next/link";
import { Suspense } from "react";
import { getSchedules } from "@/lib/schedules";
import ScheduleFilters from "@/components/ScheduleFilters";
import AiSearchBox from "@/components/AiSearchBox";
import ScheduleCard from "@/components/ScheduleCard";
import LogoMark from "@/components/ui/LogoMark";
import Reveal from "@/components/ui/Reveal";
import { buttonClass, cardClass } from "@/components/ui/styles";

// SFR-001 산행 일정 목록 및 필터 — 디자인 개편 B안 "맑은 아침"
// (AI 검색 상자 → 지역·난이도·날짜 타일 → 촘촘한 일정 카드, 카드는 스크롤하면 차례로 나타남)
type SchedulesPageProps = {
  searchParams: Promise<{
    region?: string | string[];
    difficulty?: string | string[];
    date?: string | string[];
    from?: string | string[]; // AI 검색(SFR-012) 날짜 범위
    to?: string | string[];
    q?: string | string[]; // AI 검색 문장
    ai?: string | string[];
  }>;
};

export default async function SchedulesPage({
  searchParams,
}: SchedulesPageProps) {
  const params = await searchParams;

  // URL 검색 조건을 문자열로 변환
  const region =
    typeof params.region === "string" ? params.region : "";

  const difficulty =
    typeof params.difficulty === "string" ? params.difficulty : "";

  const date =
    typeof params.date === "string" ? params.date : "";

  // AI 검색(SFR-012, 윤태현)이 붙여 주는 값
  const from = typeof params.from === "string" ? params.from : "";
  const to = typeof params.to === "string" ? params.to : "";
  const q = typeof params.q === "string" ? params.q : "";

  // 선택한 조건에 맞는 산행 일정 조회
  const schedules = await getSchedules({
    region,
    difficulty,
    date,
    from,
    to,
  });

  const hasFilter = Boolean(region || difficulty || date || from || to || q);

  return (
    // 휴대폰: 위에서 아래로 한 줄 / PC(1024px 이상): 왼쪽에 검색·필터(스크롤해도 고정), 오른쪽에 카드 2열
    <main className="px-4 pb-8 pt-5 md:px-0 md:pt-8 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-8">
      <section className="lg:sticky lg:top-[96px]">
        <h1 className="text-[26px] font-bold tracking-tight md:text-[32px]">어디로 떠나볼까요?</h1>
        <p className="mt-1.5 text-[17px] text-ink-sub">
          원하는 산행을 찾아 편안하게 버스로 떠나보세요.
        </p>

        {/* AI 자연어 검색 (SFR-012, 윤태현) */}
        <div className="mt-4">
          <AiSearchBox
            q={q}
            region={region}
            difficulty={difficulty}
            from={from}
            to={to}
            failed={params.ai === "fail"}
          />
        </div>

        {/* 지역·난이도·날짜 필터 */}
        <div className="mt-3">
          <Suspense fallback={<div className="skeleton h-[136px] rounded-2xl" />}>
            <ScheduleFilters />
          </Suspense>
        </div>
      </section>

      <section>
        <div className="mb-2 mt-5 flex min-h-12 items-center justify-between lg:mt-0">
          <h2 className="text-[18px] font-semibold text-ink-sub">
            다가오는 산행 <strong className="text-ink">{schedules.length}개</strong>
          </h2>
          {hasFilter && (
            <Link
              href="/schedules"
              className="flex min-h-12 items-center rounded-xl px-3 text-[17px] font-semibold text-primary hover:bg-primary-soft"
            >
              필터 초기화
            </Link>
          )}
        </div>

        {schedules.length === 0 ? (
          <div className={`${cardClass} flex flex-col items-center gap-3 px-6 py-10 text-center`}>
            <span className="text-sage">
              <LogoMark size={52} sunColor="#B87355" />
            </span>
            <p className="text-[19px] font-bold">조건에 맞는 산행이 없어요</p>
            <p className="text-[17px] text-ink-sub">지역이나 날짜를 바꿔서 다시 찾아보세요.</p>
            <Link href="/schedules" data-ripple className={buttonClass("primary", "md", "mt-2")}>
              필터 초기화
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
            {schedules.map((schedule, index) => (
              <li key={schedule.id}>
                <Reveal index={index} className="h-full">
                  <ScheduleCard schedule={schedule} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
