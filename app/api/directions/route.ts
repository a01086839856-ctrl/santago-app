import { NextRequest, NextResponse } from "next/server";

// SFR-009: 버스 운행 경로 조회
// 담당: 강도현

type RoutePoint = {
  lat: number;
  lng: number;
};

type Road = {
  vertexes: number[];
};

type Section = {
  roads: Road[];
};

type KakaoRoute = {
  result_code: number;
  summary: {
    distance: number;
    duration: number;
  };
  sections: Section[];
};

function isValidPoint(point: unknown): point is RoutePoint {
  if (!point || typeof point !== "object") return false;

  const p = point as RoutePoint;

  return (
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= -90 &&
    p.lat <= 90 &&
    p.lng >= -180 &&
    p.lng <= 180
  );
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.KAKAO_REST_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "카카오 REST API 키가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const points = body.points;

    if (
      !Array.isArray(points) ||
      points.length < 2 ||
      points.length > 7 ||
      !points.every(isValidPoint)
    ) {
      return NextResponse.json(
        { error: "올바른 탑승지와 산행지 좌표가 필요합니다." },
        { status: 400 }
      );
    }

    const origin = points[0];
    const destination = points[points.length - 1];

    const waypoints = points
      .slice(1, -1)
      .map((point: RoutePoint) => `${point.lng},${point.lat}`)
      .join("|");

    const params = new URLSearchParams({
      origin: `${origin.lng},${origin.lat}`,
      destination: `${destination.lng},${destination.lat}`,
      priority: "RECOMMEND",
    });

    if (waypoints) {
      params.set("waypoints", waypoints);
    }

    const response = await fetch(
      `https://apis-navi.kakaomobility.com/v1/directions?${params}`,
      {
        method: "GET",
        headers: {
          Authorization: `KakaoAK ${apiKey}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "카카오 길찾기 API 호출에 실패했습니다.",
          apiStatus: response.status,
        },
        { status: 502 }
      );
    }

    const data = await response.json();
    const route: KakaoRoute | undefined = data.routes?.[0];

    if (!route || route.result_code !== 0) {
      return NextResponse.json(
        { error: "운행 가능한 경로를 찾지 못했습니다." },
        { status: 404 }
      );
    }

    const path: RoutePoint[] = [];

    for (const section of route.sections) {
      for (const road of section.roads) {
        const vertexes = road.vertexes;

        for (let i = 0; i + 1 < vertexes.length; i += 2) {
          path.push({
            lng: vertexes[i],
            lat: vertexes[i + 1],
          });
        }
      }
    }

    return NextResponse.json({
      path,
      distance: route.summary.distance,
      duration: route.summary.duration,
    });
  } catch {
    return NextResponse.json(
      { error: "운행 경로를 조회하는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}