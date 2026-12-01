// AWS Bedrock 호출 (SFR-011·012, 윤태현)
// - Bedrock API 키(AWS_BEARER_TOKEN_BEDROCK)를 Authorization: Bearer 헤더에 넣어 Converse API를 부른다.
// - 추가 패키지 없이 fetch로 호출한다. 키는 서버에서만 쓴다(NEXT_PUBLIC_ 금지).
// - 모델: 서울 리전에서는 Claude Haiku 4.5를 "글로벌 교차 리전 추론" ID로 쓴다(BEDROCK_MODEL_ID로 바꿀 수 있음).

const DEFAULT_REGION = "ap-northeast-2";
const DEFAULT_MODEL_ID = "global.anthropic.claude-haiku-4-5-20251001-v1:0";
const TIMEOUT_MS = 25_000;

export function isBedrockConfigured(): boolean {
  return Boolean(process.env.AWS_BEARER_TOKEN_BEDROCK);
}

type ConverseOptions = {
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
};

// Bedrock에 한 번 물어보고 답 글자를 돌려준다
export async function askBedrock({
  system,
  prompt,
  maxTokens = 800,
  temperature = 0.3,
}: ConverseOptions): Promise<string> {
  const apiKey = process.env.AWS_BEARER_TOKEN_BEDROCK;
  if (!apiKey) throw new Error("AWS_BEARER_TOKEN_BEDROCK이 .env.local에 없습니다.");

  const region = process.env.BEDROCK_REGION || DEFAULT_REGION;
  const modelId = process.env.BEDROCK_MODEL_ID || DEFAULT_MODEL_ID;
  const url = `https://bedrock-runtime.${region}.amazonaws.com/model/${encodeURIComponent(modelId)}/converse`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      system: [{ text: system }],
      messages: [{ role: "user", content: [{ text: prompt }] }],
      inferenceConfig: { maxTokens, temperature },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const data = (await response.json().catch(() => ({}))) as {
    output?: { message?: { content?: { text?: string }[] } };
    message?: string;
  };
  if (!response.ok) {
    // 키가 틀리거나(403), 모델을 못 쓰는 계정이거나, 요청이 너무 많을 때(429) 여기로 온다
    throw new Error(`Bedrock 호출 실패 (${response.status}): ${data.message ?? "응답 없음"}`);
  }

  const text = (data.output?.message?.content ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) throw new Error("Bedrock 응답에 글이 없습니다.");
  return text;
}

// 답에서 JSON 부분만 꺼낸다 (모델이 앞뒤에 설명이나 ```json 을 붙여도 동작하게)
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("AI 답에 JSON이 없습니다.");
  return JSON.parse(text.slice(start, end + 1));
}
