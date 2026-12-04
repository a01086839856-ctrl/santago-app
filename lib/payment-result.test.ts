// SFR-004: 결제 결과 검증 테스트
// 담당: 강도현

import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePaymentResult } from "./payment-result";

const expected = {
  orderId: "santago-test-order",
  paymentKey: "mock-payment-key",
  amount: 50000,
};

const mockResult = {
  orderId: expected.orderId,
  paymentKey: expected.paymentKey,
  totalAmount: 50000,
  status: "DONE",
  method: "테스트",
  approvedAt: "2026-12-04T17:00:00+09:00",
};

test("정상적인 모의 응답 검증", () => {
  const result = validatePaymentResult(
    mockResult,
    expected
  );

  assert.equal(result.status, "DONE");
  assert.equal(result.amount, 50000);
});

test("결제 금액 불일치 차단", () => {
  assert.throws(() =>
    validatePaymentResult(
      { ...mockResult, totalAmount: 1000 },
      expected
    )
  );
});

test("주문 번호 불일치 차단", () => {
  assert.throws(() =>
    validatePaymentResult(
      { ...mockResult, orderId: "wrong-order" },
      expected
    )
  );
});

test("미완료 결제 차단", () => {
  assert.throws(() =>
    validatePaymentResult(
      { ...mockResult, status: "READY" },
      expected
    )
  );
});