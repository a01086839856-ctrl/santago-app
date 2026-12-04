
// 마이페이지
// SFR-005 예약 내역 조회 및 QR 탑승권
// SFR-006 마이페이지 통계 그래프 4종
// 담당: 강도현

import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export default async function MyPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/mypage");
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6 py-8">
      <header>
        <h1 className="text-3xl font-bold">
          마이페이지
        </h1>

        <p className="mt-3 text-lg text-gray-600">
          {user.name}님, 안녕하세요!
        </p>
      </header>

      <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">
          나의 예약 내역
        </h2>

        <p className="mt-3 text-lg text-gray-600">
          예약한 산행 일정과 좌석 정보를 확인하고
          QR 탑승권을 이용할 수 있습니다.
        </p>

        <Link
          href="/reservations"
          className="mt-5 flex min-h-14 items-center justify-center rounded-xl bg-green-700 px-5 text-xl font-bold text-white hover:bg-green-800"
        >
          예약 내역 및 QR 탑승권 보기
        </Link>
      </article>

      <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">
          나의 산행 통계
        </h2>

        <p className="mt-3 text-lg text-gray-600">
          산행 통계 서비스 준비 중입니다.
        </p>
      </article>

      <Link
        href="/schedules"
        className="flex min-h-12 items-center justify-center rounded-xl border border-gray-300 px-5 text-lg font-bold"
      >
        산행 일정 둘러보기
      </Link>
    </section>
  );
}
