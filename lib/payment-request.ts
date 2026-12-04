
// SFR-004: 결제 승인 요청 데이터 검증
// 담당: 강도현

type PaymentConfirmInput = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

export function validatePaymentRequest(
  input: unknown
): PaymentConfirmInput {
  if (!input || typeof input !== "object") {
    throw new Error("결제 요청 정보가 없습니다.");
  }

  const data = input as Record<string, unknown>;

  const { paymentKey, orderId, amount } = data;

  if (
    typeof paymentKey !== "string" ||
    paymentKey.trim().length === 0 ||
    paymentKey.length > 200
  ) {
    throw new Error("잘못된 결제 식별자입니다.");
  }

  if (
    typeof orderId !== "string" ||
    !/^santago-[a-f0-9-]{36}$/.test(orderId)
  ) {
    throw new Error("잘못된 주문 번호입니다.");
  }

  if (
    typeof amount !== "number" ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    throw new Error("잘못된 결제 금액입니다.");
  }

  return {
    paymentKey,
    orderId,
    amount,
  };
}
