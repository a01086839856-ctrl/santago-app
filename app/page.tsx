import LandingHero from "@/components/landing/LandingHero";
import { getSession } from "@/lib/auth/session";

// 첫 화면(랜딩). 디자인 개편 A안 "새벽 능선": 산 사진 + 안개 인터랙션 + AI 검색 + 소셜 로그인
// 로그인한 사람에게는 로그인 버튼 대신 인사와 "내 예약 보기"를 보여 준다.
export default async function HomePage() {
  const session = await getSession();

  return <LandingHero userName={session?.name ?? null} />;
}
