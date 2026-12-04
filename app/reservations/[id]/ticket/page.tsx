
// SFR-005: QR 탑승권 화면
// 담당: 강도현

import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";

import { getCurrentUser } from "@/lib/auth/session";
import { getReservationTicket } from "@/lib/reservation-history";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type TicketPageProps = {
  params: Promise<{ id: string }>;
};

export default async function TicketPage({
  params,
}: TicketPageProps) {
  const { id } = await params;
  const reservationId = Number(id);

  if (
    !Number.isSafeInteger(reservationId) ||
    reservationId <= 0
  ) {
    notFound();
  }

  const user = await getCurrentUser();

  if (!user) {
    redirect(
      `/login?next=/reservations/${reservationId}/ticket`
    );
  }

  const reservation = await getReservationTicket(
    reservationId,
    user.id
  );

  if (!reservation) {
    notFound();
  }

  const qrImage = await QRCode.toDataURL(
    reservation.qrToken,
    {
      width: 320,
      margin: 4,
      errorCorrectionLevel: "M",
    }
  );

  return (
    <main className="mx-auto max-w-lg space-y-6 px-5 py-8">
      <h1 className="text-center text-3xl font-bold">
        QR 탑승권
      </h1>

      <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <header className="bg-green-700 p-6 text-center text-white">
          <p className="text-xl font-bold">산타고 SanTago</p>

          <p className="mt-2 text-lg">예약 확정</p>

          <h2 className="mt-3 text-2xl font-bold">
            {reservation.schedule.title}
          </h2>
        </header>

        <div className="space-y-5 p-6">
          <div className="text-center">
            <p className="text-lg text-gray-500">
              예약번호
            </p>

            <p className="mt-1 text-2xl font-bold">
              #{reservation.id}
            </p>
          </div>

          <dl className="space-y-4 border-b pb-5 text-lg">
            <div>
              <dt className="text-gray-500">산행 날짜</dt>
              <dd className="font-bold">
                {reservation.schedule.hikeDate.toLocaleDateString(
                  "ko-KR",
                  { timeZone: "Asia/Seoul" }
                )}
              </dd>
            </div>

            <div>
              <dt className="text-gray-500">탑승 장소</dt>
              <dd className="font-bold">
                {reservation.boardingPoint.name}
              </dd>
              <dd className="text-gray-600">
                {reservation.boardingPoint.address}
              </dd>
            </div>

            <div>
              <dt className="text-gray-500">탑승 시간</dt>
              <dd className="font-bold">
                {reservation.boardingPoint.boardTime}
              </dd>
            </div>

            <div>
              <dt className="text-gray-500">좌석 번호</dt>
              <dd className="text-xl font-bold">
                {reservation.seats
                  .map((seat) => `${seat.seatNumber}번`)
                  .join(", ")}
              </dd>
            </div>
          </dl>

          <Image
            src={qrImage}
            alt="산타고 예약 확인용 QR 탑승권"
            width={320}
            height={320}
            unoptimized
            className="mx-auto h-auto max-w-full"
          />

          <p className="text-center text-lg text-gray-600">
            버스 탑승 시 QR 탑승권을 제시해 주세요.
          </p>

          <p className="rounded-xl bg-amber-50 p-4 text-center text-lg text-amber-900">
            시연용 탑승권입니다.
            QR코드를 다른 사람에게 공유하지 마세요.
          </p>
        </div>
      </article>

      <Link
        href="/reservations"
        className="flex min-h-14 items-center justify-center rounded-xl bg-green-700 px-5 text-lg font-bold text-white"
      >
        예약 내역 돌아가기
      </Link>
    </main>
  );
}
