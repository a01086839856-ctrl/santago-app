// SFR-004: 토스 결제 인증 성공 → 서버 승인 및 예약 확정
// 담당: 강도현
// 토스가 successUrl(?paymentKey&orderId&amount)로 돌려보낸 뒤,
// "테스트 결제 승인 및 예약 확정" 버튼을 누르면 서버가 토스 승인 API를 부르고 예약을 CONFIRMED로 바꾼다.

import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";
import { validatePaymentRequest } from "@/lib/payment-request";
import { confirmReservationPayment } from "@/lib/payment-confirmation";

type SuccessPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    paymentKey?: string;
    orderId?: string;
    amount?: string;
    error?: string;
  }>;
};

export default async function PaymentSuccessPage({
  params,
  searchParams,
}: SuccessPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const reservationId = Number(id);

  if (
    !Number.isSafeInteger(reservationId) ||
    reservationId <= 0
  ) {
    notFound();
  }

  let payment;

  try {
    payment = validatePaymentRequest({
      paymentKey: query.paymentKey,
      orderId: query.orderId,
      amount: Number(query.amount),
    });
  } catch {
    return (
      <main className="mx-auto max-w-xl space-y-6 px-5 py-12">
        <h1 className="text-3xl font-bold">
          결제 정보 오류
        </h1>

        <p className="text-lg text-gray-600">
          올바른 결제 정보를 확인할 수 없습니다.
        </p>

        <Link
          href={`/reservations/${reservationId}/pay`}
          className="block rounded-xl bg-green-700 p-4 text-center text-lg font-bold text-white"
        >
          결제 페이지 돌아가기
        </Link>
      </main>
    );
  }

  const paymentInput = payment;

  async function confirmPayment() {
    "use server";

    const user = await getCurrentUser();

    if (!user) {
      redirect("/login");
    }

    let confirmed = false;

    try {
      await confirmReservationPayment(
        reservationId,
        user.id,
        paymentInput
      );

      confirmed = true;
    } catch {
      confirmed = false;
    }

    if (confirmed) {
      // 확정되면 바로 QR 탑승권으로 (SFR-005)
      redirect(`/reservations/${reservationId}/ticket`);
    }

    const retryParams = new URLSearchParams({
      paymentKey: paymentInput.paymentKey,
      orderId: paymentInput.orderId,
      amount: String(paymentInput.amount),
      error: "1",
    });

    redirect(
      `/reservations/${reservationId}/pay/success?${retryParams}`
    );
  }

  return (
    <main className="mx-auto max-w-xl space-y-6 px-5 py-12">
      <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-3xl font-bold">
          테스트 결제 승인
        </h1>

        <p className="mt-4 text-lg text-gray-600">
          서버 승인 후 예약이 확정됩니다.
        </p>

        <div className="mt-6 rounded-xl bg-gray-50 p-5">
          <p className="text-lg text-gray-500">
            테스트 결제 금액
          </p>

          <p className="mt-2 text-3xl font-bold">
            {payment.amount.toLocaleString("ko-KR")}원
          </p>
        </div>

        {query.error === "1" && (
          <div
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-lg text-red-800"
          >
            승인 상태를 확인하지 못했습니다.
            새 결제를 시작하지 말고 관리자에게 문의해 주세요.
          </div>
        )}

        <form action={confirmPayment} className="mt-6">
          <button
            type="submit"
            className="min-h-14 w-full rounded-xl bg-green-700 px-5 py-4 text-xl font-bold text-white"
          >
            {query.error === "1"
              ? "동일 주문 승인 다시 확인"
              : "테스트 결제 승인 및 예약 확정"}
          </button>
        </form>
      </section>
    </main>
  );
}
