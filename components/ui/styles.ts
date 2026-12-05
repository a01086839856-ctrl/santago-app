// 산타고 공통 버튼·카드 모양 (색·글꼴 토큰은 app/globals.css)
// <button>, <Link>, <a> 어디에나 className으로 붙여 쓴다.
// 탭 위치에서 퍼지는 리플 효과를 쓰려면 요소에 data-ripple 속성도 붙인다.

type ButtonVariant = "primary" | "outline" | "ghost" | "kakao" | "google";
type ButtonSize = "md" | "lg";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-colors " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary " +
  "disabled:cursor-not-allowed disabled:opacity-50";

// md = 높이 54px(min-h-12, 기본 글자 18px 기준), lg = 56px(화면의 메인 버튼)
const BUTTON_SIZES: Record<ButtonSize, string> = {
  md: "min-h-12 px-5 text-[18px]",
  lg: "min-h-[56px] px-6 text-[19px]",
};

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-dark",
  outline: "border border-muted bg-surface text-ink hover:bg-page",
  ghost: "text-primary hover:bg-primary-soft",
  // 카카오 로그인 버튼 색(#FEE500)과 글자색(검정 85%)
  kakao: "bg-[#FEE500] text-black/85 hover:brightness-95",
  google: "border border-[#DAD5CC] bg-white text-ink hover:bg-page",
};

// extra에는 너비·그림자·바깥 여백처럼 겹치지 않는 클래스만 넣는다.
// 크기·색·모서리를 extra로 다시 주면(예: px-2) 어느 쪽이 적용될지 보장되지 않는다.
export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  extra = ""
) {
  return `${BUTTON_BASE} ${BUTTON_SIZES[size]} ${BUTTON_VARIANTS[variant]} ${extra}`.trim();
}

// 카드: 흰 바탕, 둥근 모서리 20px, 얇은 테두리, 약한 그림자
export const cardClass =
  "rounded-[20px] border border-muted bg-surface shadow-[0_2px_8px_rgba(26,26,26,0.04)]";
