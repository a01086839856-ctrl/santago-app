// SFR-004: 테스트 결제 주문 관리
// 담당: 강도현

import "server-only";

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";

export async function preparePayment(
  reservationId: number,
  userId: number
) {
  if (
    !Number.isSafeInteger(reservationId) ||
    reservationId <= 0
  ) {
    throw new Error("잘못된 예약 번호입니다.");
  }

  return prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findFirst({
      where: {
        id: reservationId,
        userId,
      },
    });

    if (!reservation) {
      throw new Error("예약 정보를 찾을 수 없습니다.");
    }

    if (reservation.status !== "PENDING") {
      throw new Error("결제 대기 상태의 예약이 아닙니다.");
    }

    if (
      !reservation.expiresAt ||
      reservation.expiresAt.getTime() <= Date.now()
    ) {
      throw new Error("예약 가능 시간이 만료되었습니다.");
    }

    if (
      !Number.isSafeInteger(reservation.amount) ||
      reservation.amount <= 0
    ) {
      throw new Error("올바르지 않은 결제 금액입니다.");
    }

    const existingPayment = await tx.payment.findUnique({
      where: {
        reservationId,
      },
    });

    if (existingPayment) {
      if (
        existingPayment.status !== "READY" ||
        existingPayment.amount !== reservation.amount
      ) {
        throw new Error("기존 결제 정보를 확인해 주세요.");
      }

      return existingPayment;
    }

    return tx.payment.create({
      data: {
        reservationId,
        orderId: `santago-${randomUUID()}`,
        amount: reservation.amount,
        status: "READY",
      },
    });
  });
}