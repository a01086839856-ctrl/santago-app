import type { Metadata, Viewport } from "next";
import SiteHeader from "@/components/SiteHeader";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import AppShell from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "산타고",
  description: "등산객을 위한 산행 버스 좌석 예약 서비스",
};

export const viewport: Viewport = {
  themeColor: "#1A3D28",
};

// 글꼴: Pretendard (공식 안내의 jsDelivr CDN, 화면에 쓰인 글자만 나눠 받는 dynamic subset)
const PRETENDARD_CSS =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css";

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link rel="stylesheet" href={PRETENDARD_CSS} crossOrigin="anonymous" precedence="default" />
      </head>
      <body className="min-h-full bg-[#EFEBE4]">
        <AppShell
          header={<SiteHeader />}
          /* SFR-010: Google Analytics (동의 배너·동의 철회 링크 포함) */
          footer={<GoogleAnalytics />}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
