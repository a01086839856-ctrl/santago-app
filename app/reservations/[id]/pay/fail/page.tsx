
// SFR-004: 토스페이먼츠 결제 실패 페이지
// 담당: 강도현

type FailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    code?: string;
    message?: string;
    orderId?: string;
  }>;
};

export default async function PaymentFailPage({
  params,
  searchParams,
}: FailPageProps) {
  const { id } = await params;
  const query = await searchParams;

  const validId =
    Number.isInteger(Number(id)) && Number(id) > 0;

  const errorCode =
    typeof query.code === "string"
      ? query.code.slice(0, 100)
      : "UNKNOWN_ERROR";

  const errorMessage =
    typeof query.message === "string"
      ? query.message.slice(0, 300)
      : "결제를 완료하지 못했습니다.";

  const orderId =
    typeof query.orderId === "string"
      ? query.orderId.slice(0, 100)
      : null;

  return (
    <main className="mx-auto max-w-xl space-y-6 px-5 py-12">
      <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <div className="text-5xl">!</div>

        <h1 className="mt-5 text-3xl font-bold">
          결제에 실패했습니다.
        </h1>

        <p className="mt-4 text-lg text-gray-600">
          결제가 완료되지 않았습니다.
          결제 정보를 확인하고 다시 시도해 주세요.
        </p>

        <div className="mt-6 rounded-xl bg-red-50 p-5 text-left text-lg text-red-800">
          <p className="font-bold">오류 안내</p>
          <p className="mt-2">{errorMessage}</p>
          <p className="mt-3 text-base">
            오류 코드: {errorCode}
          </p>
        </div>

        {orderId && (
          <div className="mt-5 break-all text-left text-base text-gray-600">
            주문 번호: {orderId}
          </div>
        )}

        <p className="mt-5 text-left text-lg text-gray-600">
          결제 실패만으로 예약 상태가 확정되거나 변경되지는 않습니다.
          결제 상태는 서버에서 별도로 확인해야 합니다.
        </p>
      </section>

      {validId && (
        <a
          href={`/reservations/${Number(id)}/pay`}
          className="flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-5 text-lg font-bold text-white"
        >
          결제 페이지로 돌아가기
        </a>
      )}
    </main>
  );
}
