// 산행 일정 목록 카드 (SFR-001) — 디자인 개편 B안 "맑은 아침"
// 카드 전체가 상세 화면 링크. 왼쪽 산 그림, 오른쪽 난이도·지역 뱃지 / 일정 이름 / 출발 정보 / 가격·남은 좌석
import Link from "next/link";
import MountainThumb from "@/components/MountainThumb";
import { DifficultyBadge, RegionBadge } from "@/components/ui/Badges";
import { cardClass } from "@/components/ui/styles";
import { formatShortDate } from "@/lib/dates";
import type { Schedule } from "@/types";

// 남은 좌석이 이 수 이하면 "마감 임박"으로 빨갛게 보여 준다
const ALMOST_FULL = 5;

function seatStatus(remaining: number) {
  if (remaining === 0) {
    return { text: "예약 마감", textClass: "text-ink-sub", barClass: "bg-[#9A9A9A]" };
  }
  if (remaining <= ALMOST_FULL) {
    return { text: `마감 임박 ${remaining}석`, textClass: "text-danger-ink", barClass: "bg-danger" };
  }
  return { text: `${remaining}석 남음`, textClass: "text-primary", barClass: "bg-primary" };
}

export default function ScheduleCard({ schedule }: { schedule: Schedule }) {
  const firstStop = schedule.boardingPoints[0];
  const soldOut = schedule.remainingSeats === 0;
  const seats = seatStatus(schedule.remainingSeats);
  const usedPercent =
    schedule.totalSeats > 0
      ? Math.round(((schedule.totalSeats - schedule.remainingSeats) / schedule.totalSeats) * 100)
      : 100;

  return (
    <Link
      href={`/schedules/${schedule.id}`}
      className={`${cardClass} flex h-full gap-3.5 p-3.5 transition-colors hover:border-sage focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        soldOut ? "opacity-75" : ""
      }`}
    >
      <div className="relative min-h-[124px] w-[100px] shrink-0 self-stretch overflow-hidden rounded-[14px]">
        <MountainThumb id={schedule.id} className="absolute inset-0 size-full" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap gap-1.5">
          <DifficultyBadge difficulty={schedule.difficulty} />
          <RegionBadge region={schedule.region} />
        </div>

        <h3 className="text-[18px] font-bold leading-snug">{schedule.title}</h3>

        <p className="text-[17px] text-ink-sub">
          {formatShortDate(schedule.hikeDate)}
          {firstStop && ` ${firstStop.time} ${firstStop.name} 출발`}
        </p>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1">
          <span className="text-[20px] font-bold text-primary">
            {schedule.price.toLocaleString("ko-KR")}원
          </span>
          <span className={`text-[16px] font-bold ${seats.textClass}`}>{seats.text}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={`h-full rounded-full ${seats.barClass}`} style={{ width: `${usedPercent}%` }} />
        </div>
      </div>
    </Link>
  );
}
