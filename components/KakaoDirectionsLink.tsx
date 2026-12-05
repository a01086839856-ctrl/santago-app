"use client";

// SFR-008: 탑승지까지 카카오맵 길찾기 (내 위치 → 탑승지, 대중교통)
// 위치를 못 얻으면(거부·시간 초과·HTTP) 예전처럼 도착지만 넣은 길찾기를 연다.
// 링크 형식: 카카오 지도 API 가이드 "URL로 사용하기"
//   /link/by/traffic/출발이름,위도,경도/도착이름,위도,경도  /  /link/to/이름,위도,경도

type Props = {
  name: string;
  lat: number;
  lng: number;
  className?: string;
  children: React.ReactNode;
};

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
  const fallbackUrl = `https://map.kakao.com/link/to/${place(name, lat, lng)}`;

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!("geolocation" in navigator)) return; // 기본 링크(도착지만)로 이동

    event.preventDefault();

    // 팝업 차단을 피하려고 클릭하는 순간 새 창을 먼저 연다
    const newWindow = window.open("about:blank", "_blank");
    const go = (url: string) => {
      if (newWindow && !newWindow.closed) {
        newWindow.opener = null;
        newWindow.location.href = url;
      } else {
        window.location.href = url;
      }
    };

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
      className={className}
    >
      {children}
    </a>
  );
}
