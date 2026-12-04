
// SFR-010: Google Analytics 이벤트 관리
// 담당: 강도현

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";

export function isAnalyticsConfigured() {
  return /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID);
}

export type AnalyticsEvent =
  | "view_hike_schedule"
  | "view_hike_detail"
  | "begin_reservation"
  | "begin_payment"
  | "payment_success"
  | "view_reservation_history"
  | "view_ticket"
  | "view_mypage";

export function getAnalyticsPage(pathname: string) {
  if (pathname === "/") {
    return {
      path: "/",
      title: "홈",
    };
  }

  if (pathname === "/schedules") {
    return {
      path: "/schedules",
      title: "산행 일정 목록",
      event: "view_hike_schedule",
    };
  }

  if (/^\/schedules\/\d+\/seats$/.test(pathname)) {
    return {
      path: "/schedules/detail/seats",
      title: "좌석 선택",
      event: "begin_reservation",
    };
  }

  if (/^\/schedules\/\d+$/.test(pathname)) {
    return {
      path: "/schedules/detail",
      title: "산행 일정 상세",
      event: "view_hike_detail",
    };
  }

  // 예약 단계: 결제 시작(결제 화면) → 결제 인증 성공(토스에서 돌아온 화면)
  if (/^\/reservations\/\d+\/pay$/.test(pathname)) {
    return {
      path: "/reservations/pay",
      title: "결제하기",
      event: "begin_payment",
    };
  }

  if (/^\/reservations\/\d+\/pay\/success$/.test(pathname)) {
    return {
      path: "/reservations/pay/success",
      title: "결제 승인",
      event: "payment_success",
    };
  }

  if (pathname === "/reservations") {
    return {
      path: "/reservations",
      title: "예약 내역",
      event: "view_reservation_history",
    };
  }

  if (/^\/reservations\/\d+\/ticket$/.test(pathname)) {
    return {
      path: "/reservations/ticket",
      title: "QR 탑승권",
      event: "view_ticket",
    };
  }

  if (pathname === "/mypage") {
    return {
      path: "/mypage",
      title: "마이페이지",
      event: "view_mypage",
    };
  }

  // 로그인, 결제 및 기타 페이지는 세부 주소를 기록하지 않는다.
  return {
    path: "/other",
    title: "기타 페이지",
  };
}
