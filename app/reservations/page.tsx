
// SFR-005: 예약 내역 조회 화면
// 담당: 강도현

import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";
import { getReservationHistory } from "@/lib/reservation-history";

export const dynamic = "force-dynamic";

export default async function ReservationHistoryPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/reservations");
  }

  const reservations = await getReservationHistory(user.id);

  const confirmedCount = reservations.filter(
    (reservation) => reservation.status === "CONFIRMED"
  ).length;

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">
          나의 예약 내역
        </h1>

        <p className="mt-3 text-lg text-gray-600">
          예약한 산행 일정과 QR 탑승권을 확인하세요.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-lg text-gray-600">
            전체 예약
          </p>
          <p className="mt-2 text-3xl font-bold">
            {reservations.length}건
          </p>
        </div>

        <div className="rounded-xl bg-green-50 p-5">
          <p className="text-lg text-green-800">
            예약 확정
          </p>
          <p className="mt-2 text-3xl font-bold text-green-800">
            {confirmedCount}건
          </p>
        </div>
      </section>

      {reservations.length === 0 ? (
        <section className="rounded-2xl border bg-white p-8 text-center">
          <h2 className="text-2xl font-bold">
            예약 내역이 없습니다.
          </h2>

          <p className="mt-3 text-lg text-gray-600">
            새로운 산행 일정을 찾아보세요.
          </p>

          <Link
            href="/schedules"
            className="mt-6 flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-5 text-lg font-bold text-white"
          >
            산행 일정 보기
          </Link>
        </section>
      ) : (
        <div className="space-y-5">
          {reservations.map((reservation) => {
            const expired = reservation.expired;

            const statusLabel =
              reservation.status === "CONFIRMED"
                ? "예약 확정"
                : reservation.status === "CANCELLED"
                  ? "예약 취소"
                  : expired
                    ? "예약 만료"
                    : "결제 대기";

            const statusColor =
              reservation.status === "CONFIRMED"
                ? "bg-green-100 text-green-800"
                : reservation.status === "PENDING" && !expired
                  ? "bg-amber-100 text-amber-800"
                  : "bg-gray-100 text-gray-700";

            return (
              <article
                key={reservation.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-lg text-gray-500">
                    예약번호 #{reservation.id}
                  </span>

                  <span
                    className={`rounded-full px-4 py-2 text-lg font-bold ${statusColor}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-bold text-gray-900">
                  {reservation.schedule.title}
                </h2>

                <dl className="mt-5 space-y-3 text-lg">
                  <div>
                    <dt className="text-gray-500">
                      산행 날짜
                    </dt>
                    <dd className="font-medium">
                      {reservation.schedule.hikeDate.toLocaleDateString(
                        "ko-KR",
                        { timeZone: "Asia/Seoul" }
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-gray-500">
                      탑승 장소
                    </dt>
                    <dd className="font-medium">
                      {reservation.boardingPoint.name}
                    </dd>
                    <dd className="text-gray-600">
                      {reservation.boardingPoint.address}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-gray-500">
                      탑승 시간
                    </dt>
                    <dd className="font-medium">
                      {reservation.boardingPoint.boardTime}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-gray-500">
                      예약 좌석
                    </dt>
                    <dd className="font-medium">
                      {reservation.seats.length
                        ? reservation.seats
                            .map((seat) => `${seat.seatNumber}번`)
                            .join(", ")
                        : "없음"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-gray-500">
                      예약 금액
                    </dt>
                    <dd className="text-2xl font-bold">
                      {reservation.amount.toLocaleString("ko-KR")}원
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Link
                    href={`/schedules/${reservation.schedule.id}`}
                    className="flex min-h-12 items-center justify-center rounded-xl border border-gray-300 px-4 text-lg font-bold"
                  >
                    산행 상세 보기
                  </Link>

                  {reservation.status === "CONFIRMED" && (
                    <Link
                      href={`/reservations/${reservation.id}/ticket`}
                      className="flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-4 text-lg font-bold text-white"
                    >
                      QR 탑승권 보기
                    </Link>
                  )}

                  {reservation.status === "PENDING" && !expired && (
                    <Link
                      href={`/reservations/${reservation.id}/pay`}
                      className="flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-4 text-lg font-bold text-white"
                    >
                      결제 계속하기
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Link
        href="/mypage"
        className="flex min-h-12 items-center justify-center rounded-xl border border-gray-300 px-5 text-lg font-bold"
      >
        마이페이지 돌아가기
      </Link>
    </main>
  );
}
