"use client";
// 버스 좌석 배치도 + 탑승 장소 선택 + 예약 버튼 (SFR-003, 윤태현)
import { useActionState, useState } from "react";
import { reserveSeats, type ReserveState } from "./actions";

type Props = {
  scheduleId: number;
  totalSeats: number;
  price: number;
  takenSeats: number[];
  boardingPoints: { id: number; name: string; time: string }[];
  maxSeats: number;
};

// 좌석을 줄로 나눈다: 한 줄에 4석(2 + 통로 + 2). 41석처럼 4로 나눠 1이 남으면 맨 뒷줄을 5석으로
function seatRows(total: number): number[][] {
  const numbers = Array.from({ length: total }, (_, i) => i + 1);
  const lastRowSize = total % 4 === 1 && total >= 5 ? 5 : 0;
  const body = lastRowSize ? numbers.slice(0, total - 5) : numbers;
  const rows: number[][] = [];
  for (let i = 0; i < body.length; i += 4) rows.push(body.slice(i, i + 4));
  if (lastRowSize) rows.push(numbers.slice(total - 5));
  return rows;
}

const initialState: ReserveState = { message: "" };

export default function SeatPicker(props: Props) {
  const [state, formAction, pending] = useActionState(reserveSeats, initialState);
  const [picked, setPicked] = useState<number[]>([]);
  const taken = new Set(props.takenSeats);
  // 다른 사람이 먼저 가져간 좌석은 선택에서 뺀다
  const selected = picked.filter((n) => !taken.has(n));

  function toggle(seat: number) {
    setPicked((prev) => {
      const current = prev.filter((n) => !taken.has(n));
      if (current.includes(seat)) return current.filter((n) => n !== seat);
      if (current.length >= props.maxSeats) return current;
      return [...current, seat].sort((a, b) => a - b);
    });
  }

  function seatButton(seat: number) {
    const isTaken = taken.has(seat);
    const isSelected = selected.includes(seat);
    return (
      <button
        key={seat}
        type="button"
        disabled={isTaken}
        aria-pressed={isSelected}
        aria-label={`${seat}번 좌석${isTaken ? ", 예약됨" : isSelected ? ", 선택함" : ""}`}
        onClick={() => toggle(seat)}
        className={`flex min-h-12 min-w-12 items-center justify-center rounded-lg border-2 text-lg font-bold ${
          isTaken
            ? "cursor-not-allowed border-gray-300 bg-gray-200 text-gray-400 line-through"
            : isSelected
              ? "border-green-700 bg-green-700 text-white"
              : "border-gray-300 bg-white text-gray-900 hover:border-green-700"
        }`}
      >
        {seat}
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="scheduleId" value={props.scheduleId} />
      {selected.map((seat) => (
        <input key={seat} type="hidden" name="seat" value={seat} />
      ))}

      {/* 좌석 배치도 */}
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <div className="mb-4 flex items-center justify-between text-base text-gray-600">
          <span>앞 (운전석)</span>
          <span>
            남은 좌석 {props.totalSeats - taken.size} / {props.totalSeats}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {seatRows(props.totalSeats).map((row, index) =>
            row.length === 5 ? (
              <div key={index} className="grid grid-cols-5 gap-2">
                {row.map(seatButton)}
              </div>
            ) : (
              <div key={index} className="grid grid-cols-5 gap-2">
                {row.slice(0, 2).map(seatButton)}
                <span aria-hidden="true" />
                {row.slice(2).map(seatButton)}
              </div>
            )
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-base text-gray-700">
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 rounded border-2 border-gray-300 bg-white" /> 빈 좌석
          </span>
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 rounded bg-green-700" /> 선택한 좌석
          </span>
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 rounded bg-gray-200" /> 예약된 좌석
          </span>
        </div>
      </div>

      {/* 탑승 장소 */}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xl font-bold">탑승 장소</legend>
        {props.boardingPoints.map((point, index) => (
          <label
            key={point.id}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-gray-300 px-4 has-[:checked]:border-green-700 has-[:checked]:bg-green-50"
          >
            <input
              type="radio"
              name="boardingPointId"
              value={point.id}
              defaultChecked={index === 0}
              className="h-5 w-5 accent-green-700"
            />
            <span className="text-lg">
              {point.name} <span className="text-gray-600">({point.time} 출발)</span>
            </span>
          </label>
        ))}
      </fieldset>

      {/* 합계와 예약 버튼 */}
      <div className="rounded-2xl border border-gray-200 p-4">
        <p className="text-lg">
          선택한 좌석:{" "}
          <strong>{selected.length > 0 ? selected.map((n) => `${n}번`).join(", ") : "없음"}</strong>
        </p>
        <p className="mt-1 text-lg">
          결제 금액: <strong>{(props.price * selected.length).toLocaleString("ko-KR")}원</strong>
          {selected.length > 0 && (
            <span className="text-gray-600">
              {" "}
              ({props.price.toLocaleString("ko-KR")}원 × {selected.length}석)
            </span>
          )}
        </p>
        {state.message && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-lg text-red-800">
            {state.message}
          </p>
        )}
        <button
          type="submit"
          disabled={selected.length === 0 || pending}
          className="mt-4 flex min-h-14 w-full items-center justify-center rounded-xl bg-green-700 px-5 text-lg font-bold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {pending ? "좌석 잡는 중…" : "이 좌석으로 예약하기"}
        </button>
      </div>
    </form>
  );
}
