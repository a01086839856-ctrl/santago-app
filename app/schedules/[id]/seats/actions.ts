"use server";
// 좌석 예약 버튼을 누르면 서버에서 실행되는 함수 (SFR-003, 윤태현)
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { holdSeats } from "@/lib/reservations";

export type ReserveState = { message: string };

export async function reserveSeats(
  _prev: ReserveState,
  formData: FormData
): Promise<ReserveState> {
  const scheduleId = Number(formData.get("scheduleId"));
  const seatsPath = `/schedules/${scheduleId}/seats`;

  // 로그인 확인은 화면뿐 아니라 서버 함수에서도 다시 한다
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(seatsPath)}`);

  const result = await holdSeats({
    userId: user.id,
    scheduleId,
    seatNumbers: formData.getAll("seat").map((value) => Number(value)),
    boardingPointId: Number(formData.get("boardingPointId")),
  });

  if (!result.ok) {
    // 다른 사람이 먼저 가져간 좌석이 회색으로 보이도록 화면을 다시 그린다
    revalidatePath(seatsPath);
    return { message: result.message };
  }

  // 결제 화면(SFR-004)으로 이동
  redirect(`/reservations/${result.reservationId}/pay`);
}
