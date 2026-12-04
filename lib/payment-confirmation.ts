
// SFR-004: 테스트 결제 승인 및 예약 확정
// 담당: 강도현

import "server-only";

import { prisma } from "@/lib/db";
import { validatePaymentRequest } from "./payment-request";
import { verifyPaymentOrder } from "./payment-verification";
import { confirmTossTestPayment } from "./toss-payment";

export async function confirmReservationPayment(
  reservationId: number,
  userId: number,
  input: unknown
) {
  const request = validatePaymentRequest(input);

  return prisma.$transaction(
    async (tx) => {
      // 예약 행을 잠가 동시 처리 충돌을 줄인다.
      const locked = await tx.reservation.updateMany({
        where: {
          id: reservationId,
          userId,
          status: "PENDING",
          expiresAt: { gt: new Date() },
        },
        data: {
          status: "PENDING",
        },
      });

      // 이미 처리된 동일 결제는 중복 승인하지 않는다.
      if (locked.count === 0) {
        const existing = await tx.payment.findFirst({
          where: {
            reservationId,
            orderId: request.orderId,
            paymentKey: request.paymentKey,
            amount: request.amount,
            status: "DONE",
            reservation: {
              userId,
              status: "CONFIRMED",
            },
          },
        });

        if (existing) {
          return { reservationId, confirmed: true };
        }

        throw new Error("예약 정보를 확인할 수 없습니다.");
      }

      // DB에 저장된 주문 정보 검증
      const payment = await verifyPaymentOrder(
        {
          orderId: request.orderId,
          amount: request.amount,
          userId,
        },
        tx
      );

      if (payment.reservationId !== reservationId) {
        throw new Error("예약 번호가 일치하지 않습니다.");
      }

      // 테스트 결제 승인
      const approved = await confirmTossTestPayment({
        orderId: payment.orderId,
        amount: payment.amount,
        paymentKey: request.paymentKey,
      });

      // 결제 결과 저장
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          paymentKey: approved.paymentKey,
          method: approved.method,
          status: "DONE",
          approvedAt: approved.approvedAt,
        },
      });

      // 예약 확정
      await tx.reservation.update({
        where: { id: reservationId },
        data: {
          status: "CONFIRMED",
          expiresAt: null,
        },
      });

      return {
        reservationId,
        confirmed: true,
      };
    },
    {
      isolationLevel: "ReadCommitted",
      timeout: 20000,
    }
  );
}
