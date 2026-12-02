// 앞으로 열릴 일정의 AI 산행 안내(SFR-011)를 미리 만들어 두기
// 실행: npm run ai:guides
// - 시연 때 처음 여는 화면에서 AI를 기다리지 않도록, 안내문이 없는 일정만 골라 만든다.
// - db:seed를 다시 돌리면 안내문도 지워지므로 그 뒤에 다시 실행한다.
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

async function main() {
  // .env.local을 읽은 뒤에 DB·AI 코드를 불러온다
  const { prisma } = await import("../lib/db");
  const { getOrCreateAiGuide } = await import("../lib/ai/guide");
  const { getTodayInKorea } = await import("../lib/dates");

  const schedules = await prisma.schedule.findMany({
    where: { hikeDate: { gte: new Date(`${getTodayInKorea()}T00:00:00.000Z`) } },
    orderBy: { hikeDate: "asc" },
    select: { id: true, title: true },
  });

  for (const schedule of schedules) {
    const result = await getOrCreateAiGuide(schedule.id);
    console.log(`${result.ok ? "완료" : `실패(${result.reason})`}  ${schedule.title}`);
  }
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
