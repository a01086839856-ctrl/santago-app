
"use client";

// SFR-006: 마이페이지 통계 그래프 4종
// 담당: 강도현

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import type {
  HikingStatisticsData,
} from "@/lib/hiking-statistics";

const COLORS = ["#16a34a", "#eab308", "#ea580c"];

const AXIS_STYLE = {
  fontSize: 14,
  fill: "#4b5563",
};

type Props = {
  data: HikingStatisticsData;
};

export default function HikingStatistics({
  data,
}: Props) {
  const hasRecords = data.totalHikes > 0;

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold">
          나의 산행 통계
        </h2>

        <p className="mt-2 text-lg text-gray-600">
          이번 달을 포함한 최근 6개월의 확정된 산행
          예약(이번 달 다가오는 산행 포함)을 기준으로 집계합니다.
        </p>
      </header>

      {/* 요약 정보 */}
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-green-200 bg-green-50 p-5">
          <p className="text-lg text-green-800">
            산행 예약
          </p>

          <p className="mt-3 text-3xl font-bold text-green-800">
            {data.totalHikes}회
          </p>
        </article>

        <article className="rounded-2xl border border-green-200 bg-green-50 p-5">
          <p className="text-lg text-green-800">
            총 예약 금액
          </p>

          <p className="mt-3 text-3xl font-bold text-green-800">
            {data.totalAmount.toLocaleString("ko-KR")}원
          </p>
        </article>
      </div>

      {!hasRecords && (
        <div className="rounded-xl border bg-gray-50 p-5 text-lg text-gray-600">
          최근 6개월 동안 확정된 산행 예약이
          없습니다.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* 1. 월별 산행 횟수 */}
        <article className="min-w-0 rounded-2xl border bg-white p-5 shadow-sm">
          <h3 className="text-xl font-bold">
            월별 산행 횟수
          </h3>

          <p className="mt-2 text-lg text-gray-600">
            월마다 예약한 산행 횟수입니다.
          </p>

          <div className="mt-5 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={AXIS_STYLE}
                />

                <YAxis
                  allowDecimals={false}
                  tick={AXIS_STYLE}
                />

                <Tooltip />

                <Bar
                  dataKey="count"
                  name="산행 횟수"
                  unit="회"
                  fill="#15803d"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 2. 난이도별 비율 */}
        <article className="min-w-0 rounded-2xl border bg-white p-5 shadow-sm">
          <h3 className="text-xl font-bold">
            난이도별 산행 비율
          </h3>

          <p className="mt-2 text-lg text-gray-600">
            쉬움, 보통, 어려움의 비율입니다.
          </p>

          {hasRecords ? (
            <div className="mt-5 h-64 w-full min-w-0">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={data.difficulty}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="45%"
                    outerRadius="80%"
                    paddingAngle={2}
                  >
                    {data.difficulty.map((item, index) => (
                      <Cell
                        key={item.key}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-lg text-gray-500">
              표시할 통계가 없습니다.
            </div>
          )}

          <div className="space-y-3">
            {data.difficulty.map((item, index) => {
              const percent = hasRecords
                ? (
                    (item.value / data.totalHikes) *
                    100
                  ).toFixed(1)
                : "0";

              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-lg"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{
                        backgroundColor: COLORS[index],
                      }}
                    />
                    <span>{item.name}</span>
                  </div>

                  <span className="font-bold">
                    {item.value}회 ({percent}%)
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* 3. 지역별 가로 막대그래프 */}
        <article className="min-w-0 rounded-2xl border bg-white p-5 shadow-sm">
          <h3 className="text-xl font-bold">
            지역별 산행 횟수
          </h3>

          <p className="mt-2 text-lg text-gray-600">
            어떤 지역의 산행을 예약했는지 보여줍니다.
          </p>

          <div className="mt-5 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.regions}
                layout="vertical"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={AXIS_STYLE}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={65}
                  tick={AXIS_STYLE}
                />

                <Tooltip />

                <Bar
                  dataKey="count"
                  name="산행 횟수"
                  unit="회"
                  fill="#0f766e"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 4. 월별 누적 예약 금액 */}
        <article className="min-w-0 rounded-2xl border bg-white p-5 shadow-sm">
          <h3 className="text-xl font-bold">
            월별 누적 예약 금액
          </h3>

          <p className="mt-2 text-lg text-gray-600">
            최근 6개월간 예약 금액의 누적 변화입니다.
          </p>

          <div className="mt-5 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthly}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={AXIS_STYLE}
                />

                <YAxis
                  width={75}
                  tick={AXIS_STYLE}
                  // 예약이 없으면 0~10만원 눈금으로 (0.0001만 같은 표시 방지)
                  domain={[0, (max: number) => Math.max(max, 100000)]}
                  tickFormatter={(value) =>
                    `${Number(value) / 10000}만`
                  }
                />

                <Tooltip
                  formatter={(value) =>
                    `${Number(value).toLocaleString("ko-KR")}원`
                  }
                />

                <Line
                  type="monotone"
                  dataKey="cumulativeAmount"
                  name="누적 예약 금액"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  );
}
