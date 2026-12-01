// SFR-003 좌석 선택 및 예약
// 담당: 윤태현
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getTodayInKorea } from "@/lib/dates";
import { HOLD_MINUTES, MAX_SEATS_PER_RESERVATION, getTakenSeatNumbers } from "@/lib/reservations";
import { getSchedule } from "@/lib/schedules";
import SeatPicker from "./SeatPicker";

export default async function SeatsPage({ params }: PageProps<"/schedules/[id]/seats">) {
  const { id } = await params;
  const scheduleId = Number(id);
  if (!Number.isInteger(scheduleId) || scheduleId <= 0) notFound();

  // 좌석 예약은 로그인한 회원만
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/schedules/${scheduleId}/seats`)}`);

  const schedule = await getSchedule(scheduleId);
  if (!schedule) notFound();

  const backLink = (
    <Link
      href={`/schedules/${schedule.id}`}
      className="inline-flex min-h-12 items-center text-lg font-semibold text-green-800 hover:underline"
    >
      ← 일정 상세로
    </Link>
  );

  if (schedule.hikeDate < getTodayInKorea()) {
    return (
      <section className="mx-auto flex max-w-xl flex-col gap-4 py-6">
        {backLink}
        <h1 className="text-3xl font-bold">좌석 선택</h1>
        <p className="rounded-xl bg-gray-100 p-4 text-lg">이미 지난 산행이라 예약할 수 없어요.</p>
      </section>
    );
  }

  const takenSeats = await getTakenSeatNumbers(schedule.id);

  return (
    <section className="mx-auto flex max-w-xl flex-col gap-6 py-6">
      {backLink}
      <div>
        <h1 className="text-3xl font-bold">좌석 선택</h1>
        <p className="mt-2 text-lg text-gray-700">
          {schedule.title} · {schedule.hikeDate}
        </p>
        <p className="mt-1 text-base text-gray-600">
          한 번에 {MAX_SEATS_PER_RESERVATION}석까지 고를 수 있어요. 좌석은 {HOLD_MINUTES}분 동안 잡아
          두고, 그 안에 결제하면 예약이 확정돼요.
        </p>
      </div>
      <SeatPicker
        scheduleId={schedule.id}
        totalSeats={schedule.totalSeats}
        price={schedule.price}
        takenSeats={takenSeats}
        boardingPoints={schedule.boardingPoints.map((point) => ({
          id: point.id,
          name: point.name,
          time: point.time,
        }))}
        maxSeats={MAX_SEATS_PER_RESERVATION}
      />
    </section>
  );
}
