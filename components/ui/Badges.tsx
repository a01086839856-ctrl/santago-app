// 일정 카드·상세에 쓰는 작은 뱃지 (난이도, 지역)
import { DIFFICULTIES, REGIONS, type Difficulty, type Region } from "@/types";

// 난이도 색: 쉬움 초록 / 보통 주황 / 어려움 빨강. 옅은 바탕 + 진한 글자(대비 4.5:1 이상)
const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  EASY: "bg-[#E3F1E8] text-[#1F5A36]",
  NORMAL: "bg-[#FCEBDC] text-[#8A3F06]",
  HARD: "bg-[#FBE3E3] text-[#A3242A]",
};

const BADGE = "inline-flex items-center rounded-lg px-2.5 py-0.5 text-[16px] font-bold";

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`${BADGE} ${DIFFICULTY_STYLES[difficulty]}`}>
      {DIFFICULTIES[difficulty]}
    </span>
  );
}

export function RegionBadge({ region }: { region: Region }) {
  return (
    <span className={`${BADGE} bg-[#F2EFEA] font-semibold text-[#4A4A4A]`}>
      {REGIONS[region]}
    </span>
  );
}
