
// SFR-006: 사용자별 산행 통계 조회
// 담당: 강도현

import "server-only";

import { prisma } from "@/lib/db";
import { getTodayInKorea } from "@/lib/dates";
import {
  calculateHikingStatistics,
} from "@/lib/hiking-statistics";

export async function getMyStatistics(userId: number) {
  const today = getTodayInKorea();

  const reservations = await prisma.reservation.findMany({
    where: {
      userId,
      status: "CONFIRMED",
    },
    select: {
      amount: true,
      schedule: {
        select: {
          hikeDate: true,
          region: true,
          difficulty: true,
        },
      },
    },
  });

  const records = reservations.map((reservation) => ({
    hikeDate: reservation.schedule.hikeDate
      .toISOString()
      .slice(0, 10),
    region: reservation.schedule.region,
    difficulty: reservation.schedule.difficulty,
    amount: reservation.amount,
  }));

  return calculateHikingStatistics(records, today);
}
