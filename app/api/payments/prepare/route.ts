// SFR-004: 테스트 결제 주문 생성 API
// 담당: 강도현

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { preparePayment } from "@/lib/payments";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const reservationId = body?.reservationId;

    if (
      typeof reservationId !== "number" ||
      !Number.isSafeInteger(reservationId) ||
      reservationId <= 0
    ) {
      return NextResponse.json(
        { message: "잘못된 예약 번호입니다." },
        { status: 400 }
      );
    }

    const payment = await preparePayment(
      reservationId,
      user.id
    );

    return NextResponse.json({
      reservationId: payment.reservationId,
      orderId: payment.orderId,
      amount: payment.amount,
    });
  } catch (error) {
    console.error("테스트 결제 주문 생성 실패:", error);

    return NextResponse.json(
      { message: "주문 정보를 생성하지 못했습니다." },
      { status: 500 }
    );
  }
}