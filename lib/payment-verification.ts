
// SFR-004: 서버 주문 정보 검증
// 담당: 강도현

import "server-only";
import { prisma } from "@/lib/db";

type VerifyPaymentInput = {
  orderId: string;
  amount: number;
  userId: number;
};

export async function verifyPaymentOrder(
  { orderId, amount, userId }: VerifyPaymentInput,
  db: Pick<typeof prisma, "payment"> = prisma
) {
  if (
    typeof orderId !== "string" ||
    !orderId.startsWith("santago-") ||
    orderId.length > 64
  ) {
    throw new Error("잘못된 주문 번호입니다.");
  }

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("잘못된 결제 금액입니다.");
  }

  const payment = await db.payment.findUnique({
    where: { orderId },
    include: { reservation: true },
  });

  if (!payment || payment.reservation.userId !== userId) {
    throw new Error("결제 정보를 찾을 수 없습니다.");
  }

  if (
    payment.amount !== amount ||
    payment.reservation.amount !== amount
  ) {
    throw new Error("결제 금액이 일치하지 않습니다.");
  }

  if (payment.status !== "READY") {
    throw new Error("결제 대기 상태가 아닙니다.");
  }

  if (payment.reservation.status !== "PENDING") {
    throw new Error("예약 대기 상태가 아닙니다.");
  }

  if (
    !payment.reservation.expiresAt ||
    payment.reservation.expiresAt.getTime() <= Date.now()
  ) {
    throw new Error("예약 시간이 만료되었습니다.");
  }

  return payment;
}
