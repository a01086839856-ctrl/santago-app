
// SFR-004: 토스페이먼츠 테스트 결제 승인
// 담당: 강도현

import "server-only";

import { validatePaymentRequest } from "./payment-request";
import { validatePaymentResult } from "./payment-result";

export function validateTossTestEnvironment() {
  const clientKey =
    process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "";

  const secretKey =
    process.env.TOSS_SECRET_KEY ?? "";

  if (!clientKey.startsWith("test_gck_")) {
    throw new Error("테스트 클라이언트 키를 확인해 주세요.");
  }

  if (!secretKey.startsWith("test_gsk_")) {
    throw new Error("테스트 시크릿 키를 확인해 주세요.");
  }

  return true;
}

export async function confirmTossTestPayment(input: unknown) {
  validateTossTestEnvironment();

  const payment = validatePaymentRequest(input);
  const secretKey = process.env.TOSS_SECRET_KEY!;

  const authorization = Buffer.from(
    `${secretKey}:`
  ).toString("base64");

  const response = await fetch(
    "https://api.tosspayments.com/v1/payments/confirm",
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `confirm-${payment.orderId}`,
      },
      body: JSON.stringify(payment),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    }
  );

  const result: unknown = await response.json();

  if (!response.ok) {
    throw new Error("테스트 결제 승인에 실패했습니다.");
  }

  return validatePaymentResult(result, payment);
}
