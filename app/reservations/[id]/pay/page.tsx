// 결제 대기 화면: 좌석 선점(SFR-003) → 결제(SFR-004)
// - 윤태현(SFR-003): 예약 내용 확인, 결제 기한, 좌석 다시 고르기까지 만들어 둠
// - 강도현(SFR-004): "결제 영역"의 토스페이먼츠 결제 위젯(PaymentWidget)
//   → 토스 인증 뒤 /reservations/[id]/pay/success 에서 서버 승인 + 예약 확정
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getReservationForPayment } from "@/lib/reservations";
import { cancelHoldAndReselect } from "./actions";
import PaymentWidget from "./PaymentWidget";

function formatTimeInKorea(date: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function PayPage({ params }: PageProps<"/reservations/[id]/pay">) {
  const { id } = await params;
  const reservationId = Number(id);
  if (!Number.isInteger(reservationId) || reservationId <= 0) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/reservations/${reservationId}/pay`)}`);

  // 본인 예약만 보인다. 남의 예약 번호를 넣으면 404
  const reservation = await getReservationForPayment(reservationId, user.id);
  if (!reservation) notFound();

  const { expired } = reservation;

  return (
    <section className="mx-auto flex max-w-xl flex-col gap-6 py-6">
      <h1 className="text-3xl font-bold">
        {reservation.status === "CONFIRMED" ? "예약 확정" : "결제하기"}
      </h1>

      <dl className="grid grid-cols-[7rem_1fr] gap-y-3 rounded-2xl border border-gray-200 p-5 text-lg">
        <dt className="text-gray-600">산행</dt>
        <dd className="font-bold">{reservation.schedule.title}</dd>
        <dt className="text-gray-600">날짜</dt>
        <dd>{reservation.schedule.hikeDate.toISOString().slice(0, 10)}</dd>
        <dt className="text-gray-600">탑승 장소</dt>
        <dd>
          {reservation.boardingPoint.name} ({reservation.boardingPoint.boardTime} 출발)
        </dd>
        <dt className="text-gray-600">좌석</dt>
        <dd>{reservation.seats.map((seat) => `${seat.seatNumber}번`).join(", ")}</dd>
        <dt className="text-gray-600">결제 금액</dt>
        <dd className="font-bold">{reservation.amount.toLocaleString("ko-KR")}원</dd>
      </dl>

      {reservation.status === "CONFIRMED" && (
        <div className="flex flex-col gap-3 rounded-xl bg-green-50 p-4 text-lg text-green-900">
          <p>결제가 끝나 예약이 확정됐어요.</p>
          <Link
            href={`/reservations/${reservation.id}/ticket`}
            className="flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-5 font-bold text-white"
          >
            QR 탑승권 보기
          </Link>
        </div>
      )}

      {expired && (
        <div className="flex flex-col gap-3 rounded-xl bg-red-50 p-4 text-lg text-red-800">
          <p>결제 시간이 지나 좌석이 풀렸어요. 좌석을 다시 골라 주세요.</p>
          <Link
            href={`/schedules/${reservation.schedule.id}/seats`}
            className="flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-5 font-bold text-white"
          >
            좌석 다시 고르기
          </Link>
        </div>
      )}

      {reservation.status === "PENDING" && !expired && (
        <>
          <p className="rounded-xl bg-yellow-50 p-4 text-lg">
            좌석을 잡아 두었어요.{" "}
            <strong>
              {reservation.expiresAt ? formatTimeInKorea(reservation.expiresAt) : ""}까지
            </strong>{" "}
            결제하지 않으면 좌석이 풀려요.
          </p>

          {/* ───── 결제 영역 (SFR-004, 강도현) ───── */}
          <PaymentWidget
            reservationId={reservation.id}
            amount={reservation.amount}
            orderName={`${reservation.schedule.title} ${reservation.seats.length}석`}
          />

          <form action={cancelHoldAndReselect}>
            <input type="hidden" name="reservationId" value={reservation.id} />
            <input type="hidden" name="scheduleId" value={reservation.schedule.id} />
            <button
              type="submit"
              className="flex min-h-12 w-full items-center justify-center rounded-xl border border-gray-300 bg-white px-5 text-lg font-bold hover:bg-gray-50"
            >
              좌석 다시 고르기
            </button>
          </form>
        </>
      )}
    </section>
  );
}
