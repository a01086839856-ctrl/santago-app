import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import LogoMark from "@/components/ui/LogoMark";
import HeaderNav from "@/components/HeaderNav";

// 모든 화면 위에 보이는 공통 헤더 (랜딩 / 제외)
// 왼쪽 로고(→ 산행 일정), 오른쪽은 로그인 상태면 이름 첫 글자 동그라미(→ 마이페이지)와 로그아웃,
// 아니면 로그인 버튼 (SFR-007). PC 화면(768px 이상)에서는 가운데에 메뉴(HeaderNav)도 보인다
export default async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-30 border-b border-muted bg-surface/95 backdrop-blur">
      <nav className="flex items-center gap-2 px-4 py-2 md:mx-auto md:max-w-[1200px] md:gap-3 md:px-6">
        <Link
          href="/schedules"
          className="mr-auto flex min-h-12 items-center gap-2 text-[22px] font-bold tracking-tight text-primary"
        >
          <LogoMark />
          산타고
        </Link>
        <HeaderNav />
        {session ? (
          <>
            <Link
              href="/mypage"
              aria-label={`마이페이지 (${session.name}님)`}
              className="flex size-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-white"
            >
              {session.name.trim().charAt(0) || "산"}
            </Link>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="min-h-12 rounded-xl px-3 text-base font-semibold text-ink-sub hover:bg-page"
              >
                로그아웃
              </button>
            </form>
          </>
        ) : (
          <Link
            href="/login"
            className="flex min-h-12 items-center rounded-xl border border-muted bg-surface px-4 font-bold hover:bg-page"
          >
            로그인
          </Link>
        )}
      </nav>
    </header>
  );
}
