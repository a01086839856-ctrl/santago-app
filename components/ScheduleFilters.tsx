"use client";

// SFR-001 지역·난이도·날짜 필터 — 디자인 개편 B안: 큰 타일(위에 이름, 아래 고른 값)
// 고른 타일은 딥그린 테두리. 값을 바꾸면 바로 주소(?region=...)가 바뀌어 목록이 다시 조회된다.
// 필터 초기화는 목록 화면(개수 옆)에 있다.
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { DIFFICULTIES, REGIONS } from "@/types";

function Tile({
  label,
  active,
  wide = false,
  children,
}: {
  label: string;
  active: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={`relative flex min-h-16 flex-col justify-center rounded-2xl px-3.5 py-1.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary ${
        active ? "border-2 border-primary bg-primary-soft" : "border border-muted bg-surface"
      } ${wide ? "col-span-2 md:col-span-1 lg:col-span-2" : ""}`}
    >
      <span className={`text-[15px] font-semibold ${active ? "text-primary" : "text-ink-sub"}`}>
        {label}
      </span>
      {children}
    </label>
  );
}

const Chevron = () => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    className="pointer-events-none absolute bottom-3.5 right-3 text-ink-sub"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const fieldClass =
  "w-full appearance-none bg-transparent pr-6 text-[18px] font-bold text-ink outline-none";

export default function ScheduleFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const region = searchParams.get("region") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const date = searchParams.get("date") ?? "";

  function updateFilter(name: "region" | "difficulty" | "date", value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }

    const query = params.toString();

    router.push(query ? `/schedules?${query}` : "/schedules");
  }

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-2">
      <Tile label="지역" active={Boolean(region)}>
        <select
          value={region}
          onChange={(event) => updateFilter("region", event.target.value)}
          className={fieldClass}
        >
          <option value="">전체</option>
          {Object.entries(REGIONS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <Chevron />
      </Tile>

      <Tile label="난이도" active={Boolean(difficulty)}>
        <select
          value={difficulty}
          onChange={(event) => updateFilter("difficulty", event.target.value)}
          className={fieldClass}
        >
          <option value="">전체</option>
          {Object.entries(DIFFICULTIES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <Chevron />
      </Tile>

      <Tile label="산행 날짜" active={Boolean(date)} wide>
        <input
          type="date"
          value={date}
          onChange={(event) => updateFilter("date", event.target.value)}
          className="w-full bg-transparent text-[18px] font-bold text-ink outline-none"
        />
      </Tile>
    </div>
  );
}
