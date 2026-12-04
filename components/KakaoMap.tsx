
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

type RouteResult = {
  path: { lat: number; lng: number }[];
  distance: number;
  duration: number;
};

type KakaoMapInstance = {
  setBounds: (
    bounds: InstanceType<KakaoMaps["LatLngBounds"]>,
    padding?: number
  ) => void;
  panTo: (position: KakaoLatLng) => void;
  setLevel: (level: number) => void;
};

type KakaoMaps = {
  Polyline: new (options: {
    map: KakaoMapInstance;
    path: KakaoLatLng[];
    strokeWeight: number;
    strokeColor: string;
    strokeOpacity: number;
    strokeStyle: string;
  }) => {
    setMap: (map: KakaoMapInstance | null) => void;
  };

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

  const routePolylineRef = useRef<
  InstanceType<KakaoMaps["Polyline"]> | null
  >(null);

  const routeAbortRef = useRef<AbortController | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeMessage, setRouteMessage] = useState("");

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

      // SFR-009: 운행 경로 상태 초기화
      setRouteResult(null);
      setRouteLoading(false);
      setRouteMessage("");
    });

    return () => {
      cancelled = true;

      requestIdRef.current += 1;

  // 진행 중인 길찾기 API 요청 취소
  if (routeAbortRef.current) {
    routeAbortRef.current.abort();
    routeAbortRef.current = null;
  }

  // 기존 운행 경로 제거
  if (routePolylineRef.current) {
    routePolylineRef.current.setMap(null);
    routePolylineRef.current = null;
  }

  cleanupTasks.forEach((cleanup) => cleanup());

      if (myLocationRef.current) {
        myLocationRef.current.setMap(null);
        myLocationRef.current = null;
      }

      mapInstanceRef.current = null;
    };
  }, [loaded, points]);

    // SFR-009: 버스 운행 경로 조회
  async function showBusRoute() {
    const map = mapInstanceRef.current;
    const maps = window.kakao?.maps;

    if (!map || !maps) {
      setRouteMessage("지도를 불러오는 중입니다.");
      return;
    }

    if (points.length < 2) {
      setRouteMessage("운행 경로를 조회할 좌표가 부족합니다.");
      return;
    }

    // 이전 요청 취소
    routeAbortRef.current?.abort();

    const controller = new AbortController();
    routeAbortRef.current = controller;

    // 기존 경로 제거
    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null);
      routePolylineRef.current = null;
    }

    setRouteLoading(true);
    setRouteResult(null);
    setRouteMessage("운행 경로를 조회하고 있습니다.");

    try {
      const response = await fetch("/api/directions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          points: points.map((point) => ({
            lat: point.lat,
            lng: point.lng,
          })),
        }),
        signal: controller.signal,
      });

      const data = await response.json();

      if (
        controller.signal.aborted ||
        mapInstanceRef.current !== map
      ) {
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "운행 경로 조회에 실패했습니다."
        );
      }

      const result: RouteResult = data;

      if (!Array.isArray(result.path) || result.path.length < 2) {
        throw new Error("표시할 운행 경로가 없습니다.");
      }

      // 도로 경로 좌표를 카카오맵 좌표로 변환
const routePath = result.path.map(
  (point) => new maps.LatLng(point.lat, point.lng)
);

// 지도에 운행 경로 표시
routePolylineRef.current = new maps.Polyline({
  map,
  path: routePath,
  strokeWeight: 6,
  strokeColor: "#2563eb",
  strokeOpacity: 0.9,
  strokeStyle: "solid",
});

// 전체 운행 경로가 보이도록 지도 범위 조정
const routeBounds = new maps.LatLngBounds();

routePath.forEach((position) => {
  routeBounds.extend(position);
});

map.setBounds(routeBounds, 50);

setRouteResult(result);
setRouteMessage("운행 경로를 조회했습니다.");
    } catch (error) {
      if (controller.signal.aborted) return;

      // 도로 경로를 못 찾으면 탑승지 → 산행지를 점선 직선으로라도 보여 준다
      if (mapInstanceRef.current === map) {
        const straightPath = points.map(
          (point) => new maps.LatLng(point.lat, point.lng)
        );

        routePolylineRef.current = new maps.Polyline({
          map,
          path: straightPath,
          strokeWeight: 5,
          strokeColor: "#2563eb",
          strokeOpacity: 0.8,
          strokeStyle: "shortdash",
        });

        const straightBounds = new maps.LatLngBounds();
        straightPath.forEach((position) => straightBounds.extend(position));
        map.setBounds(straightBounds, 50);

        setRouteMessage(
          "도로 경로를 찾지 못해 탑승지와 산행지를 직선(점선)으로 이었습니다."
        );
        return;
      }

      setRouteMessage(
        error instanceof Error
          ? error.message
          : "운행 경로를 불러오지 못했습니다."
      );
    } finally {
      if (routeAbortRef.current === controller) {
        setRouteLoading(false);
        routeAbortRef.current = null;
      }
    }
  }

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

        <button
          type="button"
          onClick={showBusRoute}
          disabled={!mapReady || routeLoading || points.length < 2}
          className="min-h-12 rounded-xl bg-green-700 px-4 py-3 text-lg font-semibold text-white hover:bg-green-800 disabled:bg-gray-400"
        >
          {routeLoading ? "경로 조회 중..." : "버스 운행 경로 보기"}
        </button>
      </div>

        {routeMessage && (
        <p
          role="status"
          className="mb-3 text-lg text-gray-700"
        >
          {routeMessage}
        </p>
      )}

      {locationMessage && (
        <p
          role="status"
          className="mb-3 text-base text-gray-700"
        >
          {locationMessage}
        </p>
      )}

            {routeResult && (
        <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4">
          <h3 className="mb-3 text-xl font-bold text-green-800">
            버스 예상 운행 정보
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-lg text-gray-600">
                총 이동 거리
              </p>
              <p className="text-2xl font-bold text-green-800">
                {(routeResult.distance / 1000).toFixed(1)} km
              </p>
            </div>

            <div>
              <p className="text-lg text-gray-600">
                예상 소요 시간
              </p>
              <p className="text-2xl font-bold text-green-800">
                {Math.floor(routeResult.duration / 3600)}시간{" "}
                {Math.floor((routeResult.duration % 3600) / 60)}분
              </p>
            </div>
          </div>

          <p className="mt-3 text-base text-gray-600">
            실제 운행 시간은 교통 상황에 따라 달라질 수 있습니다.
          </p>
        </div>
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
