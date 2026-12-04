
// SFR-005: 사용자 예약 내역 및 탑승권 조회
// 담당: 강도현

import "server-only";

import { prisma } from "@/lib/db";

export async function getReservationHistory(userId: number) {
  const now = Date.now();

  const reservations = await prisma.reservation.findMany({
    where: { userId },
    select: {
      id: true,
      status: true,
      amount: true,
      createdAt: true,
      expiresAt: true,
      schedule: {
        select: {
          id: true,
          title: true,
          mountain: true,
          hikeDate: true,
        },
      },
      boardingPoint: {
        select: {
          name: true,
          address: true,
          boardTime: true,
        },
      },
      seats: {
        select: { seatNumber: true },
        orderBy: { seatNumber: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return reservations.map((reservation) => ({
    ...reservation,
    expired:
      reservation.status === "PENDING" &&
      reservation.expiresAt !== null &&
      reservation.expiresAt.getTime() <= now,
  }));
}

export async function getReservationTicket(
  reservationId: number,
  userId: number
) {
  return prisma.reservation.findFirst({
    where: {
      id: reservationId,
      userId,
      status: "CONFIRMED",
    },
    select: {
      id: true,
      amount: true,
      qrToken: true,
      schedule: {
        select: {
          title: true,
          mountain: true,
          hikeDate: true,
        },
      },
      boardingPoint: {
        select: {
          name: true,
          address: true,
          boardTime: true,
        },
      },
      seats: {
        select: { seatNumber: true },
        orderBy: { seatNumber: "asc" },
      },
    },
  });
}
