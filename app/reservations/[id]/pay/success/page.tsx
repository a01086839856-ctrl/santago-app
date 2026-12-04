
// SFR-004: 토스페이먼츠 결제 성공 페이지
// 담당: 강도현

type SuccessPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    paymentKey?: string;
    orderId?: string;
    amount?: string;
  }>;
};

export default async function PaymentSuccessPage({
  params,
  searchParams,
}: SuccessPageProps) {
  const { id } = await params;
  const query = await searchParams;

  const paymentKey = query.paymentKey;
  const orderId = query.orderId;
  const amount = Number(query.amount);

  const valid =
    Number.isInteger(Number(id)) &&
    Number(id) > 0 &&
    typeof paymentKey === "string" &&
    paymentKey.length > 0 &&
    typeof orderId === "string" &&
    orderId.startsWith("santago-") &&
    Number.isSafeInteger(amount) &&
    amount > 0;

  return (
    <main className="mx-auto max-w-xl space-y-6 px-5 py-12">
      <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        {valid ? (
          <>
            <div className="text-5xl">✓</div>

            <h1 className="mt-5 text-3xl font-bold">
              결제 인증 완료
            </h1>

            <p className="mt-4 text-lg text-gray-600">
              결제 요청이 정상적으로 전달되었습니다.
            </p>

            <div className="mt-6 rounded-xl bg-yellow-50 p-5 text-left text-lg text-yellow-900">
              서버에서 토스페이먼츠 승인 확인을
              완료하기 전까지 예약은 확정되지 않습니다.
            </div>

            <dl className="mt-6 space-y-3 text-left text-lg">
              <div>
                <dt className="text-gray-500">주문 번호</dt>
                <dd className="break-all font-medium">
                  {orderId}
                </dd>
              </div>

              <div>
                <dt className="text-gray-500">결제 금액</dt>
                <dd className="font-bold">
                  {amount.toLocaleString("ko-KR")}원
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold">
              결제 정보를 확인할 수 없습니다.
            </h1>

            <p className="mt-4 text-lg text-gray-600">
              전달된 결제 정보가 올바르지 않습니다.
            </p>
          </>
        )}
      </section>

      <a
        href={`/reservations/${id}/pay`}
        className="flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-5 text-lg font-bold text-white"
      >
        결제 페이지로 돌아가기
      </a>
    </main>
  );
}
