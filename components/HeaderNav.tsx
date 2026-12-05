"use client";
// PC 화면(폭 768px 이상)에서 헤더 가운데에 보이는 메뉴. 휴대폰에서는 하단 탭바가 대신한다.
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/schedules", label: "산행 일정" },
  { href: "/reservations", label: "내 예약" },
  { href: "/mypage", label: "마이페이지" },
];

export default function HeaderNav() {
  const pathname = usePathname();

  return (
    <ul className="hidden items-center gap-1 md:flex">
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center rounded-xl px-4 text-[18px] ${
                active
                  ? "bg-primary-soft font-bold text-primary"
                  : "font-semibold text-ink-sub hover:bg-page hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
