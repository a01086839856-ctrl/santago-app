"use client";

// SFR-008: 탑승지까지 카카오맵 길찾기 (내 위치 → 탑승지, 대중교통)
// 위치를 못 얻으면(거부·시간 초과·HTTP) 예전처럼 도착지만 넣은 길찾기를 연다.
// 링크 형식: 카카오 지도 API 가이드 "URL로 사용하기"
//   /link/by/traffic/출발이름,위도,경도/도착이름,위도,경도  /  /link/to/이름,위도,경도
//
// 2026-12-06 수정: 예전에는 누르자마자 빈 새 탭(about:blank)을 먼저 열었는데,
// 브라우저의 "위치 권한 허용" 질문은 원래 탭에 떠서 사용자가 답할 수 없었고 빈 탭만 남았다.
// 이제는 지금 탭에서 위치를 먼저 받고(버튼에 "내 위치 확인 중…" 표시), 받은 뒤 같은 탭에서 카카오맵으로 이동한다.

import { useState } from "react";

type Props = {
  name: string;
  lat: number;
  lng: number;
  className?: string;
  children: React.ReactNode;
};

// 위치 권한 질문에 답하지 않고 두면 위치 요청이 끝나지 않으므로, 이 시간이 지나면 도착지만 넣은 길찾기로 간다
const GIVE_UP_MS = 15000;

function place(name: string, lat: number, lng: number) {
  // 이름에 쉼표가 있으면 카카오가 좌표를 잘못 읽으므로 공백으로 바꾼다
  return `${encodeURIComponent(name.replace(/,/g, " "))},${lat},${lng}`;
}

export default function KakaoDirectionsLink({
  name,
  lat,
  lng,
  className,
  children,
}: Props) {
  const [locating, setLocating] = useState(false);
  const fallbackUrl = `https://map.kakao.com/link/to/${place(name, lat, lng)}`;

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!("geolocation" in navigator)) return; // 기본 링크(도착지만, 새 탭)로 이동

    event.preventDefault();
    if (locating) return;
    setLocating(true);

    let done = false;
    const go = (url: string) => {
      if (done) return;
      done = true;
      window.clearTimeout(giveUp);
      setLocating(false);
      window.location.href = url;
    };
    const giveUp = window.setTimeout(() => go(fallbackUrl), GIVE_UP_MS);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const from = place("내 위치", position.coords.latitude, position.coords.longitude);
        go(`https://map.kakao.com/link/by/traffic/${from}/${place(name, lat, lng)}`);
      },
      () => go(fallbackUrl),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }

  return (
    <a
      href={fallbackUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-busy={locating}
      className={className}
    >
      {locating ? "내 위치 확인 중…" : children}
    </a>
  );
}
