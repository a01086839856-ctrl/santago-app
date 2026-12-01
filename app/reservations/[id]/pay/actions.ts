"use server";
// 결제 대기 예약 취소 → 좌석 다시 고르기 (SFR-003, 윤태현)
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { cancelHold } from "@/lib/reservations";

export async function cancelHoldAndReselect(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const reservationId = Number(formData.get("reservationId"));
  const scheduleId = Number(formData.get("scheduleId"));
  await cancelHold(reservationId, user.id);
  redirect(`/schedules/${scheduleId}/seats`);
}
