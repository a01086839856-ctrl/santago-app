"use client";
// 하단 고정 탭바: 홈(산행 일정) / 내 예약 / 마이페이지. 지금 화면의 탭은 딥그린으로 표시
// 휴대폰·작은 태블릿(폭 768px 미만)에서만 보인다. PC에서는 헤더 메뉴(HeaderNav)를 쓴다
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  {
    href: "/schedules",
    label: "홈",
    icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    href: "/reservations",
    label: "내 예약",
    icon: (
      <>
        <rect x="3" y="6" width="18" height="14" rx="2" />
        <path d="M8 6V3.5M16 6V3.5M3 11h18" />
      </>
    ),
  },
  {
    href: "/mypage",
    label: "마이페이지",
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
      </>
    ),
  },
];

export default function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="하단 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-muted bg-surface pb-[env(safe-area-inset-bottom)] min-[481px]:border-x md:hidden"
    >
      <ul className="grid h-[76px] grid-cols-3">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[15px] ${
                  active ? "font-bold text-primary" : "font-semibold text-ink-sub"
                }`}
              >
                <svg
                  aria-hidden="true"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? 2.3 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {tab.icon}
                </svg>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
