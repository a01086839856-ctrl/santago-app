// SFR-004: 테스트 결제 승인 결과 검증
// 담당: 강도현

type ExpectedPayment = {
  orderId: string;
  amount: number;
  paymentKey: string;
};

export function validatePaymentResult(
  result: unknown,
  expected: ExpectedPayment
) {
  if (!result || typeof result !== "object") {
    throw new Error("잘못된 결제 응답입니다.");
  }

  const data = result as Record<string, unknown>;

  if (data.orderId !== expected.orderId) {
    throw new Error("주문 번호가 일치하지 않습니다.");
  }

  if (data.paymentKey !== expected.paymentKey) {
    throw new Error("결제 식별자가 일치하지 않습니다.");
  }

  if (data.totalAmount !== expected.amount) {
    throw new Error("결제 금액이 일치하지 않습니다.");
  }

  if (data.status !== "DONE") {
    throw new Error("결제가 완료되지 않았습니다.");
  }

  if (
    typeof data.method !== "string" ||
    typeof data.approvedAt !== "string"
  ) {
    throw new Error("결제 승인 정보가 올바르지 않습니다.");
  }

  const approvedAt = new Date(data.approvedAt);

  if (Number.isNaN(approvedAt.getTime())) {
    throw new Error("결제 승인 시간이 올바르지 않습니다.");
  }

  return {
    orderId: expected.orderId,
    paymentKey: expected.paymentKey,
    amount: expected.amount,
    method: data.method,
    status: "DONE" as const,
    approvedAt,
  };
}