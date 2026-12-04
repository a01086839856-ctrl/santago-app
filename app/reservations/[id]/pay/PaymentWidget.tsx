
"use client";

// SFR-004: 토스페이먼츠 테스트 결제 위젯
// 담당: 강도현

import { useEffect, useState, useRef } from "react";
import {
  loadTossPayments,
  ANONYMOUS,
} from "@tosspayments/tosspayments-sdk";

type PaymentWidgetProps = {
  reservationId: number;
  amount: number;
  orderName: string;
};

const clientKey =
  process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "";

type Widgets = ReturnType<
  Awaited<ReturnType<typeof loadTossPayments>>["widgets"]
>;

export default function PaymentWidget({
  reservationId,
  amount,
  orderName,
}: PaymentWidgetProps) {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const widgetsRef = useRef<Widgets | null>(null);
  const requestingRef = useRef(false);

  const methodCheckRef = useRef<
    (() => Promise<boolean>) | null
  >(null);

  const paymentSelector = `payment-method-${reservationId}`;
  const agreementSelector = `agreement-${reservationId}`;

  useEffect(() => {
    let cancelled = false;
    const cleanup: Array<() => void> = [];

    async function initializeWidgets() {
      try {
        setReady(false);
        setError(null);

        if (!clientKey.startsWith("test_gck_")) {
          throw new Error("테스트 결제 키를 확인해 주세요.");
        }

        if (!Number.isSafeInteger(amount) || amount <= 0) {
          throw new Error("잘못된 결제 금액입니다.");
        }

        const tossPayments =
          await loadTossPayments(clientKey);

        if (cancelled) return;

        const widgets = tossPayments.widgets({
          customerKey: ANONYMOUS,
        });

        await widgets.setAmount({
          currency: "KRW",
          value: amount,
        });

        if (cancelled) return;

        const paymentMethods =
          await widgets.renderPaymentMethods({
            selector: `#${paymentSelector}`,
            variantKey: "DEFAULT",
          });

        if (cancelled) {
          paymentMethods.destroy();
          return;
        }

        cleanup.push(() => paymentMethods.destroy());

        const agreement = await widgets.renderAgreement({
          selector: `#${agreementSelector}`,
          variantKey: "AGREEMENT",
        });

        if (cancelled) {
          agreement.destroy();
          return;
        }

        cleanup.push(() => agreement.destroy());

        methodCheckRef.current = async () => {
          const selected =
            await paymentMethods.getSelectedPaymentMethod();

          const method = selected as {
            method?: string;
            code?: string;
          } | null;

          return (method?.method ?? method?.code) === "CARD";
        };

        widgetsRef.current = widgets;
        setReady(true);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "결제 화면을 불러오지 못했습니다."
        );
      }
    }

    void initializeWidgets();

    return () => {
      cancelled = true;
      widgetsRef.current = null;
      methodCheckRef.current = null;
      cleanup.forEach((destroy) => destroy());
    };
  }, [amount, paymentSelector, agreementSelector]);

  async function handlePayment() {
    if (
      !ready ||
      !widgetsRef.current ||
      requestingRef.current
    ) {
      return;
    }

    requestingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      if (!(await methodCheckRef.current?.())) {
        throw new Error(
          "현재 데모에서는 카드 테스트 결제만 지원합니다."
        );
      }

      const response = await fetch(
        "/api/payments/prepare",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reservationId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ?? "주문 생성에 실패했습니다."
        );
      }

      if (
        typeof data.orderId !== "string" ||
        data.reservationId !== reservationId ||
        data.amount !== amount
      ) {
        throw new Error("서버 주문 정보가 일치하지 않습니다.");
      }

      const widgets = widgetsRef.current;

      if (!widgets) {
        throw new Error("결제 화면이 준비되지 않았습니다.");
      }

      await widgets.requestPayment({
        orderId: data.orderId,
        orderName,
        successUrl:
          `${window.location.origin}/reservations/${reservationId}/pay/success`,
        failUrl:
          `${window.location.origin}/reservations/${reservationId}/pay/fail`,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "결제를 요청하지 못했습니다."
      );
    } finally {
      requestingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-lg text-amber-900">
        테스트 전용 결제 화면입니다.
        실제 결제 정보를 입력하지 마세요.
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <p className="text-lg text-gray-600">
          {orderName}
        </p>
        <p className="mt-2 text-2xl font-bold text-gray-900">
          {amount.toLocaleString("ko-KR")}원
        </p>
      </div>

      <div id={paymentSelector} />
      <div id={agreementSelector} />

      {!ready && !error && (
        <p role="status" className="py-4 text-center text-lg text-gray-500">
          결제 화면을 불러오는 중입니다...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-lg text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handlePayment}
        disabled={!ready || loading}
        className="min-h-14 w-full rounded-xl bg-green-700 px-6 py-4 text-xl font-bold text-white disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {loading
          ? "결제 요청 중..."
          : `${amount.toLocaleString("ko-KR")}원 테스트 결제`}
      </button>
    </section>
  );
}
