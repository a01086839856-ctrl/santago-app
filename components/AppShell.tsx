"use client";
// 화면 틀: 모바일 우선
// - 폭 768px 미만(휴대폰): 가운데 정렬한 폭 480px 기둥 + 하단 탭바
// - 폭 768px 이상(PC·태블릿 가로): 화면 전체를 쓰고 내용은 최대 1200px, 메뉴는 헤더에
// - 첫 화면(/)은 풀스크린 랜딩이라 헤더·탭바 없이 그대로 보여 준다
// - 홈(산행 일정)·내 예약·마이페이지에는 하단 탭바를 붙인다
//   (상세·좌석·결제처럼 예약 단계 화면은 탭바 없이 진행에 집중)
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import BottomTabBar from "@/components/BottomTabBar";
import RippleEffect from "@/components/ui/RippleEffect";

const TAB_PAGES = ["/schedules", "/reservations", "/mypage"];

type Props = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

export default function AppShell({ header, footer, children }: Props) {
  const pathname = usePathname();

  if (pathname === "/") {
    return (
      <>
        <RippleEffect />
        {children}
        {footer}
      </>
    );
  }

  const showTabs = TAB_PAGES.includes(pathname);

  return (
    <div
      className={`mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-page min-[481px]:border-x min-[481px]:border-muted md:max-w-none md:border-x-0 ${
        showTabs ? "pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0" : ""
      }`}
    >
      <RippleEffect />
      {header}
      <div className="w-full flex-1 md:mx-auto md:max-w-[1200px] md:px-6">{children}</div>
      {footer}
      {showTabs && <BottomTabBar />}
    </div>
  );
}
