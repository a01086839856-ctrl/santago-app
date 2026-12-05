// AI 자연어 검색: GET /api/ai/search?q=이번 주말 경상도 쉬운 산 (SFR-012, 윤태현)
// 문장을 조건으로 바꾼 뒤, 일정 목록 화면(/schedules)을 그 조건의 주소로 연다.
import { NextResponse, type NextRequest } from "next/server";
import { MAX_QUERY_LENGTH, parseSearchQuery } from "@/lib/ai/search";
import { getAppUrl } from "@/lib/auth/providers";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  // 배포 서버는 Nginx 뒤라 request.nextUrl.origin이 http://localhost:3000이 된다 → APP_URL 사용
  const target = new URL("/schedules", getAppUrl(request.nextUrl.origin));
  if (!q) return NextResponse.redirect(target, 303);

  target.searchParams.set("q", q);
  const result = await parseSearchQuery(q);

  if (!result.ok) {
    // 해석 실패 → 일반 필터로 찾도록 안내
    target.searchParams.set("ai", "fail");
    return NextResponse.redirect(target, 303);
  }

  const { region, difficulty, from, to } = result.condition;
  if (region) target.searchParams.set("region", region);
  if (difficulty) target.searchParams.set("difficulty", difficulty);
  if (from) target.searchParams.set("from", from);
  if (to) target.searchParams.set("to", to);
  return NextResponse.redirect(target, 303);
}
