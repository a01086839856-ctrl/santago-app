// 일정 카드 왼쪽의 산 그림(사진 대신 쓰는 능선 일러스트)
// DB에 일정별 사진이 없어서, 실제와 다른 산 사진을 붙이지 않으려고 그림으로 둔다.
// 일정 번호에 따라 색과 능선 모양이 달라진다. 장식이라 화면 낭독기는 읽지 않는다.
const PALETTES = [
  { sky: "#A9BFC8", far: "#6F8C8A", near: "#34503F" },
  { sky: "#B9CFC2", far: "#7FA08C", near: "#3E5E4A" },
  { sky: "#C9D3DA", far: "#9AAAB2", near: "#55686C" },
  { sky: "#D9C7A8", far: "#A0876B", near: "#5B4A3A" },
  { sky: "#E2D6B8", far: "#C2AE7E", near: "#7E8B52" },
];

const SHAPES = [
  {
    far: "M0 70 L22 50 L45 64 L70 38 L100 58 L100 124 L0 124 Z",
    near: "M0 96 L30 78 L58 92 L84 74 L100 84 L100 124 L0 124 Z",
  },
  {
    far: "M0 60 L28 36 L52 56 L76 44 L100 62 L100 124 L0 124 Z",
    near: "M0 90 L24 80 L50 98 L78 70 L100 88 L100 124 L0 124 Z",
  },
];

type Props = {
  id: number;
  className?: string;
};

export default function MountainThumb({ id, className = "" }: Props) {
  const palette = PALETTES[id % PALETTES.length];
  const shape = SHAPES[id % SHAPES.length];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 124"
      preserveAspectRatio="none"
      className={className}
      style={{ background: palette.sky }}
    >
      <circle cx="76" cy="26" r="9" fill="#F6EEDC" opacity="0.9" />
      <path d={shape.far} fill={palette.far} />
      <path d={shape.near} fill={palette.near} />
    </svg>
  );
}
