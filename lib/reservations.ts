// 좌석 예약 (SFR-003, 윤태현)
// - 좌석을 고르면 "결제 대기(PENDING)" 예약을 만들고 10분 동안 좌석을 잡아 둔다(선점).
// - 10분 안에 결제(SFR-004)하면 CONFIRMED, 못 하면 다음 예약 때 지워져 좌석이 풀린다.
// - 같은 좌석을 두 사람이 동시에 눌러도 DB의 (일정 + 좌석 번호) 유일 조건 때문에 한 명만 성공한다.
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { getTodayInKorea } from "@/lib/dates";

export const HOLD_MINUTES = 10; // 결제 전 좌석 선점 시간
export const MAX_SEATS_PER_RESERVATION = 4; // 한 번에 예약할 수 있는 좌석 수

// "지금 사용 중인 좌석"의 조건: 확정된 예약 + 아직 10분이 안 지난 결제 대기 예약
export function activeSeatWhere(now = new Date()): Prisma.ReservationSeatWhereInput {
  return {
    reservation: {
      OR: [
        { status: "CONFIRMED" },
        { status: "PENDING", OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      ],
    },
  };
}

// 좌석 화면에서 "이미 예약된 좌석" 번호 목록
export async function getTakenSeatNumbers(scheduleId: number): Promise<number[]> {
  const seats = await prisma.reservationSeat.findMany({
    where: { scheduleId, ...activeSeatWhere() },
    select: { seatNumber: true },
    orderBy: { seatNumber: "asc" },
  });
  return seats.map((seat) => seat.seatNumber);
}

export type HoldSeatsInput = {
  userId: number;
  scheduleId: number;
  seatNumbers: number[];
  boardingPointId: number;
};

export type HoldSeatsResult =
  | { ok: true; reservationId: number }
  | { ok: false; message: string };

// 좌석 선점(결제 대기 예약 만들기)
export async function holdSeats(input: HoldSeatsInput): Promise<HoldSeatsResult> {
  const seatNumbers = [...new Set(input.seatNumbers)].sort((a, b) => a - b);
  if (seatNumbers.length === 0) {
    return { ok: false, message: "좌석을 1개 이상 골라 주세요." };
  }
  if (seatNumbers.length > MAX_SEATS_PER_RESERVATION) {
    return { ok: false, message: `한 번에 ${MAX_SEATS_PER_RESERVATION}석까지 예약할 수 있어요.` };
  }

  const schedule = await prisma.schedule.findUnique({
    where: { id: input.scheduleId },
    include: { boardingPoints: { select: { id: true } } },
  });
  if (!schedule) return { ok: false, message: "없는 산행 일정이에요." };

  const today = getTodayInKorea();
  if (schedule.hikeDate.toISOString().slice(0, 10) < today) {
    return { ok: false, message: "이미 지난 산행은 예약할 수 없어요." };
  }
  if (seatNumbers.some((n) => !Number.isInteger(n) || n < 1 || n > schedule.totalSeats)) {
    return { ok: false, message: "없는 좌석 번호가 있어요. 다시 골라 주세요." };
  }
  if (!schedule.boardingPoints.some((point) => point.id === input.boardingPointId)) {
    return { ok: false, message: "탑승 장소를 골라 주세요." };
  }

  const now = new Date();
  try {
    const reservation = await prisma.$transaction(async (tx) => {
      // 1) 10분이 지난 결제 대기 예약을 지워 좌석을 풀어 준다 (좌석·결제 줄도 함께 지워짐)
      await tx.reservation.deleteMany({
        where: { scheduleId: schedule.id, status: "PENDING", expiresAt: { lt: now } },
      });
      // 2) 같은 사람이 이 일정에 잡아 둔 결제 대기 예약이 있으면 지운다 (좌석을 다시 고른 경우)
      await tx.reservation.deleteMany({
        where: { scheduleId: schedule.id, userId: input.userId, status: "PENDING" },
      });
      // 3) 새 결제 대기 예약 + 좌석 줄 저장. 이미 누가 가진 좌석이면 여기서 DB가 거부한다(P2002)
      return tx.reservation.create({
        data: {
          userId: input.userId,
          scheduleId: schedule.id,
          boardingPointId: input.boardingPointId,
          status: "PENDING",
          amount: schedule.price * seatNumbers.length,
          expiresAt: new Date(now.getTime() + HOLD_MINUTES * 60 * 1000),
          seats: {
            create: seatNumbers.map((seatNumber) => ({ scheduleId: schedule.id, seatNumber })),
          },
        },
        select: { id: true },
      });
    });
    return { ok: true, reservationId: reservation.id };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return {
        ok: false,
        message: "방금 다른 분이 먼저 예약한 좌석이 있어요. 회색 좌석을 빼고 다시 골라 주세요.",
      };
    }
    throw error;
  }
}

// 결제 화면에서 쓰는 예약 정보 (본인 예약만)
export async function getReservationForPayment(reservationId: number, userId: number) {
  const reservation = await prisma.reservation.findFirst({
    where: { id: reservationId, userId },
    include: {
      schedule: { select: { id: true, title: true, mountain: true, hikeDate: true, price: true } },
      boardingPoint: { select: { name: true, boardTime: true } },
      seats: { select: { seatNumber: true }, orderBy: { seatNumber: "asc" } },
      payment: { select: { status: true } },
    },
  });
  if (!reservation) return null;
  // 결제 대기인데 10분이 지났으면 좌석이 풀린 것으로 본다
  const expired =
    reservation.status === "PENDING" &&
    reservation.expiresAt !== null &&
    reservation.expiresAt.getTime() < Date.now();
  return { ...reservation, expired };
}

// 결제 대기 예약 취소(좌석 다시 고르기). 본인 것만, 결제 대기 상태만 지운다
export async function cancelHold(reservationId: number, userId: number) {
  const result = await prisma.reservation.deleteMany({
    where: { id: reservationId, userId, status: "PENDING" },
  });
  return result.count > 0;
}
