// 산행 일정 목록을 불러오는 동안 보이는 카드 모양 스켈레톤 (반짝이는 회색 상자 3개)
export default function SchedulesLoading() {
  return (
    <div
      className="px-4 pb-8 pt-5 md:px-0 md:pt-8 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-8"
      aria-busy="true"
      aria-label="산행 일정을 불러오는 중"
    >
      <div className="space-y-4">
        <div className="skeleton h-8 w-52 rounded-lg" />
        <div className="skeleton h-14 rounded-2xl" />
        <div className="grid grid-cols-2 gap-2">
          <div className="skeleton h-16 rounded-2xl" />
          <div className="skeleton h-16 rounded-2xl" />
        </div>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4 lg:mt-14">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="flex gap-3.5 rounded-[18px] border border-muted bg-surface p-3.5">
            <div className="skeleton h-[124px] w-[100px] shrink-0 rounded-[14px]" />
            <div className="flex flex-1 flex-col gap-2.5 py-1">
              <div className="skeleton h-6 w-24 rounded-md" />
              <div className="skeleton h-6 w-full rounded-md" />
              <div className="skeleton h-5 w-3/4 rounded-md" />
              <div className="skeleton mt-auto h-6 w-1/2 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
