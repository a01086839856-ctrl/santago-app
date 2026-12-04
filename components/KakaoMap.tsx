
"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

type BoardingPoint = {
  id: number | string;
  name: string;
  lat: number;
  lng: number;
};

type Props = {
  points: BoardingPoint[];
};

type KakaoLatLng = object;

type KakaoMapInstance = {
  setBounds: (
    bounds: InstanceType<KakaoMaps["LatLngBounds"]>,
    padding?: number
  ) => void;
  panTo: (position: KakaoLatLng) => void;
  setLevel: (level: number) => void;
};

type KakaoMaps = {
  LatLng: new (lat: number, lng: number) => KakaoLatLng;

  LatLngBounds: new () => {
    extend: (position: KakaoLatLng) => void;
  };

  Map: new (
    element: HTMLElement,
    options: {
      center: KakaoLatLng;
      level: number;
    }
  ) => KakaoMapInstance;

  Marker: new (options: {
    position: KakaoLatLng;
    map: KakaoMapInstance;
    title?: string;
  }) => {
    setMap: (map: KakaoMapInstance | null) => void;
  };

  InfoWindow: new (options: {
    content: string;
    removable?: boolean;
  }) => {
    open: (map: KakaoMapInstance, marker: object) => void;
    close: () => void;
  };

  CustomOverlay: new (options: {
    position: KakaoLatLng;
    content: string;
    map: KakaoMapInstance;
    yAnchor?: number;
    zIndex?: number;
  }) => {
    setMap: (map: KakaoMapInstance | null) => void;
  };

  event: {
    addListener: (
      target: object,
      eventName: string,
      handler: () => void
    ) => void;

    removeListener: (
      target: object,
      eventName: string,
      handler: () => void
    ) => void;
  };

  load: (callback: () => void) => void;
};

declare global {
  interface Window {
    kakao?: {
      maps: KakaoMaps;
    };
  }
}

export default function KakaoMap({ points }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);

  const mapInstanceRef = useRef<KakaoMapInstance | null>(null);

  const myLocationRef = useRef<
    InstanceType<KakaoMaps["CustomOverlay"]> | null
  >(null);

  const requestIdRef = useRef(0);

  const [loaded, setLoaded] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const apiKey = process.env.NEXT_PUBLIC_KAKAO_MAP_JS_KEY;

  useEffect(() => {
    if (!loaded || !mapRef.current || !window.kakao || !points.length) {
      return;
    }

    let cancelled = false;
    const maps = window.kakao.maps;

    const cleanupTasks: (() => void)[] = [];

    maps.load(() => {
      if (cancelled || !mapRef.current) return;

      const first = points[0];

      const map = new maps.Map(mapRef.current, {
        center: new maps.LatLng(first.lat, first.lng),
        level: 5,
      });

      mapInstanceRef.current = map;

      const bounds = new maps.LatLngBounds();

      let openedInfoWindow:
        | InstanceType<KakaoMaps["InfoWindow"]>
        | null = null;

      points.forEach((point) => {
        const position = new maps.LatLng(point.lat, point.lng);

        const marker = new maps.Marker({
  map,
  position,
  title: point.name,
});

if (point.id === "destination") {
  const destinationOverlay = new maps.CustomOverlay({
    map,
    position,
    yAnchor: 1.8,
    zIndex: 5,
    content: `
      <div style="
        background:#15803d;
        color:white;
        padding:6px 12px;
        border-radius:8px;
        font-size:16px;
        font-weight:bold;
        white-space:nowrap;
      ">
        ⛰️ 산행지
      </div>
    `,
  });

  cleanupTasks.push(() => {
    destinationOverlay.setMap(null);
  });
}
        bounds.extend(position);

        const infoWindow = new maps.InfoWindow({
          content: `
            <div style="
              padding:10px 14px;
              font-size:14px;
              font-weight:600;
              white-space:nowrap;
              color:#111827;
            ">
              ${escapeHtml(point.name)}
            </div>
          `,
          removable: true,
        });

        const handleClick = () => {
          if (openedInfoWindow) {
            openedInfoWindow.close();
          }

          infoWindow.open(map, marker);
          openedInfoWindow = infoWindow;
        };

        maps.event.addListener(marker, "click", handleClick);

        cleanupTasks.push(() => {
          maps.event.removeListener(marker, "click", handleClick);
          infoWindow.close();
          marker.setMap(null);
        });
      });

      // 모든 탑승 장소가 보이도록 지도 범위 자동 조정
      if (points.length > 1) {
        map.setBounds(bounds, 50);
      }

      setMapReady(true);
      setLocating(false);
      setLocationMessage("");
    });

    return () => {
      cancelled = true;

      requestIdRef.current += 1;

      cleanupTasks.forEach((cleanup) => cleanup());

      if (myLocationRef.current) {
        myLocationRef.current.setMap(null);
        myLocationRef.current = null;
      }

      mapInstanceRef.current = null;
    };
  }, [loaded, points]);

  // SFR-008: 사용자 현재 위치 표시
  function showMyLocation() {
    const map = mapInstanceRef.current;
    const maps = window.kakao?.maps;

    if (!map || !maps) {
      setLocationMessage("지도를 불러오는 중입니다.");
      return;
    }

    if (!window.isSecureContext) {
      setLocationMessage(
        "현재 위치 기능은 HTTPS 또는 localhost에서 사용할 수 있습니다."
      );
      return;
    }

    if (!navigator.geolocation) {
      setLocationMessage(
        "현재 브라우저는 위치 정보 기능을 지원하지 않습니다."
      );
      return;
    }

    setLocating(true);
    setLocationMessage("현재 위치를 확인하고 있습니다.");

    const requestId = ++requestIdRef.current;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (
          requestId !== requestIdRef.current ||
          mapInstanceRef.current !== map
        ) {
          return;
        }

        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        const currentPosition = new maps.LatLng(lat, lng);

        // 기존 내 위치 마커 제거
        if (myLocationRef.current) {
          myLocationRef.current.setMap(null);
        }

        // 현재 위치를 파란색 원형 마커로 표시
        myLocationRef.current = new maps.CustomOverlay({
          map,
          position: currentPosition,
          yAnchor: 0.5,
          zIndex: 10,
          content: `
            <div style="
              display:flex;
              flex-direction:column;
              align-items:center;
              gap:5px;
            ">
              <div style="
                padding:5px 10px;
                background:#2563eb;
                color:white;
                border-radius:8px;
                font-size:14px;
                font-weight:bold;
                white-space:nowrap;
              ">
                내 위치
              </div>

              <div style="
                width:20px;
                height:20px;
                background:#2563eb;
                border:3px solid white;
                border-radius:50%;
                box-shadow:0 0 0 5px rgba(37,99,235,0.25);
              "></div>
            </div>
          `,
        });

        // 현재 위치로 지도 이동
        map.setLevel(4);
        map.panTo(currentPosition);

        setLocationMessage("현재 위치를 지도에 표시했습니다.");
        setLocating(false);
      },

      (error) => {
        if (requestId !== requestIdRef.current) return;

        setLocating(false);

        switch (error.code) {
          case 1:
            setLocationMessage(
              "위치 접근이 거부되었습니다. 브라우저의 위치 권한을 확인해 주세요."
            );
            break;

          case 2:
            setLocationMessage(
              "현재 위치를 확인할 수 없습니다."
            );
            break;

          case 3:
            setLocationMessage(
              "위치 확인 시간이 초과되었습니다. 다시 시도해 주세요."
            );
            break;

          default:
            setLocationMessage(
              "위치 정보를 불러오지 못했습니다."
            );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  // 전체 탑승 장소 다시 보기
  function showAllBoardingPoints() {
    const map = mapInstanceRef.current;
    const maps = window.kakao?.maps;

    if (!map || !maps || !points.length) return;

    if (points.length === 1) {
      map.setLevel(5);
      map.panTo(
        new maps.LatLng(points[0].lat, points[0].lng)
      );
      return;
    }

    const bounds = new maps.LatLngBounds();

    points.forEach((point) => {
      bounds.extend(new maps.LatLng(point.lat, point.lng));
    });

    map.setBounds(bounds, 50);
  }

  if (!apiKey) {
    return (
      <p className="text-red-700">
        카카오맵 JavaScript 키가 설정되지 않았습니다.
      </p>
    );
  }

  return (
    <>
      <Script
        src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${apiKey}&autoload=false`}
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
        onError={() =>
          setLocationMessage("카카오맵을 불러오지 못했습니다.")
        }
      />

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={showMyLocation}
          disabled={!mapReady || locating}
          className="min-h-12 rounded-xl bg-blue-600 px-4 py-3 text-lg font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
        >
          {locating ? "위치 확인 중..." : "◎ 내 위치 보기"}
        </button>

        <button
          type="button"
          onClick={showAllBoardingPoints}
          disabled={!mapReady}
          className="min-h-12 rounded-xl border border-green-700 px-4 py-3 text-lg font-semibold text-green-800 hover:bg-green-50 disabled:opacity-50"
        >
          전체 탑승지·산행지 보기
        </button>
      </div>

      {locationMessage && (
        <p
          role="status"
          className="mb-3 text-base text-gray-700"
        >
          {locationMessage}
        </p>
      )}

      <div
        ref={mapRef}
        className="h-[350px] w-full rounded-xl"
        aria-label="버스 탑승지, 산행지 및 현재 위치 지도"
      />
    </>
  );
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}
