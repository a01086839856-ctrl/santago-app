"use client";
// 첫 화면(랜딩) — 디자인 개편 A안 "새벽 능선"
// - 풀스크린 산 사진 + 켄번스(3초 동안 1.05배 → 1배), 글자는 아래에서 떠오름
// - 마우스(모바일은 터치)를 따라오는 안개 4겹: 크기·속도가 다르고 lerp로 부드럽게 따라옴
// - 하단 능선 실루엣 3겹: 포인터 위치에 따라 겹마다 다른 속도로 살짝 움직임(패럴랙스)
// - 화면 아래 30%에는 옅은 안개가 좌우로 천천히 흐름(8초 반복)
// - "움직임 줄이기" 설정이면 안개 따라오기·패럴랙스·애니메이션을 모두 끔
import Link from "next/link";
import { useEffect, useRef } from "react";
import LogoMark from "@/components/ui/LogoMark";
import { buttonClass } from "@/components/ui/styles";
import { sendAnalyticsEvent } from "@/lib/analytics";

// Unsplash 산 사진 (Unsplash 라이선스: 무료 사용 가능)
const HERO_PHOTO =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80";

// 안개 덩어리: 크기(px)와 따라오는 속도(lerp 비율)
const FOG = [
  { size: 300, speed: 0.08 },
  { size: 220, speed: 0.055 },
  { size: 380, speed: 0.035 },
  { size: 170, speed: 0.11 },
];

// 능선 3겹: 뒤 → 앞. depth가 클수록 포인터를 따라 더 많이 움직인다(가까운 산)
const RIDGES = [
  {
    d: "M0 120 L46 92 L86 108 L130 70 L172 96 L218 60 L264 92 L316 74 L362 100 L430 80 L430 220 L0 220 Z",
    fill: "#7BA89A",
    opacity: 0.3,
    depth: 0.02,
  },
  {
    d: "M0 150 L54 128 L102 146 L150 112 L202 140 L254 118 L300 138 L352 116 L430 136 L430 220 L0 220 Z",
    fill: "#3D6B52",
    opacity: 0.5,
    depth: 0.045,
  },
  {
    d: "M0 182 L64 164 L118 178 L176 156 L234 176 L292 160 L350 178 L430 164 L430 220 L0 220 Z",
    fill: "#1E3D2A",
    opacity: 0.8,
    depth: 0.08,
  },
];

const shadow = { textShadow: "0 2px 16px rgba(0,0,0,0.45)" };

export default function LandingHero({ userName }: { userName: string | null }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fogRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ridgeRefs = useRef<(SVGSVGElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // 목표(포인터) 위치와 각 안개의 현재 위치. 처음엔 화면 가운데 조금 아래
    const target = { x: root.clientWidth / 2, y: root.clientHeight * 0.62 };
    const fogPos = FOG.map(() => ({ ...target }));
    let ridgeShift = 0;
    let frame = 0;
    let running = false;

    function draw() {
      let moving = false;
      fogPos.forEach((p, i) => {
        p.x += (target.x - p.x) * FOG[i].speed;
        p.y += (target.y - p.y) * FOG[i].speed;
        if (Math.abs(target.x - p.x) + Math.abs(target.y - p.y) > 0.5) moving = true;
        const el = fogRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${p.x - FOG[i].size / 2}px, ${p.y - FOG[i].size / 2}px, 0)`;
        }
      });

      const wantShift = target.x - root!.clientWidth / 2;
      ridgeShift += (wantShift - ridgeShift) * 0.08;
      if (Math.abs(wantShift - ridgeShift) > 0.5) moving = true;
      ridgeRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `translate3d(${-ridgeShift * RIDGES[i].depth}px, 0, 0)`;
      });

      // 다 따라오면 멈춰서 배터리를 아낀다. 포인터가 다시 움직이면 재시작
      if (moving) {
        frame = requestAnimationFrame(draw);
      } else {
        running = false;
      }
    }

    function start() {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(draw);
    }

    function handlePointer(event: PointerEvent) {
      const rect = root!.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      start();
    }

    draw();
    root.addEventListener("pointermove", handlePointer);
    root.addEventListener("pointerdown", handlePointer);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", handlePointer);
      root.removeEventListener("pointerdown", handlePointer);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-dvh flex-col overflow-hidden bg-primary-dark text-white"
    >
      {/* 배경 사진 + 어둡게 덮는 그라데이션 */}
      <div
        aria-hidden="true"
        className="kenburns absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_PHOTO})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(10,30,15,0.5) 0%, rgba(10,30,15,0.2) 40%, rgba(10,30,15,0.7) 100%)",
        }}
      />

      {/* 포인터를 따라오는 안개 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {FOG.map((fog, i) => (
          <div
            key={fog.size}
            ref={(el) => {
              fogRefs.current[i] = el;
            }}
            className="absolute left-0 top-0 rounded-full will-change-transform"
            style={{
              width: fog.size,
              height: fog.size,
              transform: `translate(calc(50vw - ${fog.size / 2}px), calc(62dvh - ${fog.size / 2}px))`,
              background: "radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)",
            }}
          />
        ))}
      </div>

      {/* 하단 능선 3겹 + 흐르는 안개 */}
      {RIDGES.map((ridge, i) => (
        <svg
          key={ridge.fill}
          ref={(el) => {
            ridgeRefs.current[i] = el;
          }}
          aria-hidden="true"
          viewBox="0 0 430 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -left-5 bottom-0 h-[min(220px,28dvh)] w-[calc(100%+40px)] will-change-transform md:h-[min(300px,32dvh)]"
        >
          <path d={ridge.d} fill={ridge.fill} fillOpacity={ridge.opacity} />
        </svg>
      ))}
      <div
        aria-hidden="true"
        className="fog-drift pointer-events-none absolute bottom-0 left-[-20%] h-[30%] w-[140%]"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 30% 85%, rgba(255,255,255,0.16), transparent 70%), radial-gradient(ellipse 50% 35% at 75% 90%, rgba(255,255,255,0.12), transparent 70%)",
        }}
      />

      {/* 글자·검색·버튼 */}
      {/* 휴대폰: 폭 480px 가운데 / PC(768px 이상): 폭 1200px 안에서 왼쪽 정렬, 글자를 더 크게 */}
      <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-between px-5 pb-7 pt-14 md:max-w-[1200px] md:px-10 md:pb-20 md:pt-10">
        <p className="flex items-center gap-2.5 text-2xl font-bold tracking-tight md:text-[28px]" style={shadow}>
          <LogoMark size={34} sunColor="#FFFFFF" />
          산타고
        </p>

        <div className="rise-in flex flex-col gap-3.5 pt-10 md:max-w-[560px] md:gap-4">
          <h1 className="text-[34px] font-bold leading-tight tracking-tight md:text-[52px] lg:text-[60px]" style={shadow}>
            등산이 더 쉬워지는
            <br />
            버스 예약 플랫폼
          </h1>
          <p className="mb-2 text-[19px] md:text-[22px]" style={shadow}>
            원하는 산까지, 버스 한 번에
          </p>

          {/* AI 자연어 검색 (SFR-012): 기존 /api/ai/search가 조건으로 바꿔 일정 목록으로 보낸다 */}
          <form
            action="/api/ai/search"
            method="get"
            onSubmit={() => sendAnalyticsEvent("landing_search")}
            className="flex h-[60px] items-center gap-2 rounded-[20px] border border-white/25 bg-white/12 pl-4 pr-2 backdrop-blur-[20px]"
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0">
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
            </svg>
            <input
              name="q"
              required
              maxLength={100}
              aria-label="AI에게 말로 산행 일정 찾기"
              placeholder="이번 주말 경상도 쉬운 산 찾아줘"
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-white outline-none placeholder:text-white/80"
            />
            <button
              type="submit"
              data-ripple
              aria-label="AI로 찾기"
              className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-primary hover:bg-primary-dark"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
            </button>
          </form>

          <Link
            href="/schedules"
            data-ripple
            className={buttonClass("primary", "lg", "w-full shadow-[0_8px_24px_rgba(0,0,0,0.25)]")}
          >
            산행 일정 둘러보기
          </Link>

          {userName ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/25 bg-white/12 px-4 py-3 backdrop-blur-[20px]">
              <p className="text-[17px]">
                <strong>{userName}</strong>님, 반가워요
              </p>
              <Link
                href="/reservations"
                className="flex min-h-12 items-center rounded-xl px-3 text-[17px] font-bold underline underline-offset-4"
              >
                내 예약 보기
              </Link>
            </div>
          ) : (
            <>
              {/* 로그인은 카카오·구글 사이트로 이동하므로 <Link>(미리 불러오기)가 아닌 일반 <a>를 쓴다 (login 화면과 같음) */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a
                  href="/api/auth/kakao?next=%2Fschedules"
                  data-ripple
                  className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-[14px] bg-[#FEE500] px-2 text-[17px] font-bold text-black/85 hover:brightness-95"
                >
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                    <path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9L6.4 20l3.6-2.4c.6.1 1.3.1 2 .1 5 0 9-3.1 9-6.9S17 4 12 4z" fill="#000000" />
                  </svg>
                  카카오 로그인
                </a>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a
                  href="/api/auth/google?next=%2Fschedules"
                  className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-[14px] bg-white px-2 text-[17px] font-bold text-ink hover:bg-page"
                >
                  <span aria-hidden="true" className="text-[19px] font-bold text-[#4285F4]">
                    G
                  </span>
                  구글 로그인
                </a>
              </div>
              <p className="text-center text-[16px] text-white/90" style={shadow}>
                로그인 없이도 일정은 둘러볼 수 있어요
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
