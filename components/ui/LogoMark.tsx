// 산타고 로고 아이콘: 산 능선 + 해. 글자색(currentColor)을 따라간다.
type Props = {
  size?: number;
  sunColor?: string;
};

export default function LogoMark({ size = 30, sunColor = "#B87355" }: Props) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 34 34">
      <path
        d="M3 28 L13 11 L19 20 L23 14 L31 28 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="8" r="3" fill={sunColor} />
    </svg>
  );
}
