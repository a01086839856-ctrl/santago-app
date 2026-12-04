
// SFR-006: 산행 통계 계산
// 담당: 강도현

export type HikingRecord = {
  hikeDate: string;
  region: string;
  difficulty: string;
  amount: number;
};

const REGION_LABELS: Record<string, string> = {
  CAPITAL: "수도권",
  GANGWON: "강원",
  CHUNGCHEONG: "충청",
  JEOLLA: "전라",
  GYEONGSANG: "경상",
  JEJU: "제주",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "쉬움",
  NORMAL: "보통",
  HARD: "어려움",
};

export function calculateHikingStatistics(
  records: HikingRecord[],
  today: string
) {
  const [year, month] = today.split("-").map(Number);

  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      Date.UTC(year, month - 1 - (5 - index), 1)
    );

    return {
      key: date.toISOString().slice(0, 7),
      month: `${date.getUTCMonth() + 1}월`,
      count: 0,
      amount: 0,
      cumulativeAmount: 0,
    };
  });

  const difficulty = Object.entries(
    DIFFICULTY_LABELS
  ).map(([key, name]) => ({
    key,
    name,
    value: 0,
  }));

  const regions = Object.entries(REGION_LABELS).map(
    ([key, name]) => ({
      key,
      name,
      count: 0,
    })
  );

  const startDate = `${monthly[0].key}-01`;

  const completed = records.filter(
    (record) =>
      record.hikeDate >= startDate &&
      record.hikeDate < today
  );

  let totalAmount = 0;

  for (const record of completed) {
    totalAmount += record.amount;

    const monthData = monthly.find(
      (item) => item.key === record.hikeDate.slice(0, 7)
    );

    if (monthData) {
      monthData.count += 1;
      monthData.amount += record.amount;
    }

    const difficultyData = difficulty.find(
      (item) => item.key === record.difficulty
    );

    if (difficultyData) {
      difficultyData.value += 1;
    }

    const regionData = regions.find(
      (item) => item.key === record.region
    );

    if (regionData) {
      regionData.count += 1;
    }
  }

  let cumulative = 0;

  for (const item of monthly) {
    cumulative += item.amount;
    item.cumulativeAmount = cumulative;
  }

  regions.sort((a, b) => b.count - a.count);

  return {
    totalHikes: completed.length,
    totalAmount,
    monthly,
    difficulty,
    regions,
  };
}

export type HikingStatisticsData = ReturnType<
  typeof calculateHikingStatistics
>;
