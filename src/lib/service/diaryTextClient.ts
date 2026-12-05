import { z } from "zod";

import { lmStudioChatPath } from "@/lib/diaryAiConfig";
import { env } from "@/lib/env";

const lmStudioTimeoutMs = 90_000;

const completionSchema = z.object({
  choices: z
    .array(z.object({ message: z.object({ content: z.string() }) }))
    .nonempty(),
});

const lmStudioErrorMessages = {
  unavailable:
    "LM Studioに接続できませんでした。ローカルサーバーの起動を確認してください。",
  timeout: "LM Studioの応答がタイムアウトしました。もう一度お試しください。",
  invalidResponse:
    "LM Studioで生成できませんでした。モデルIDと構造化出力への対応を確認してください。",
};

export class LmStudioGenerationError extends Error {
  constructor(code: keyof typeof lmStudioErrorMessages) {
    super(lmStudioErrorMessages[code]);
    this.name = "LmStudioGenerationError";
  }
}

type GenerateDiaryTextParams<Result> = {
  name: string;
  instruction: string;
  schema: object;
  input: object;
  parse: (value: unknown) => Result;
  generateWithFirebase: (prompt: string) => Promise<string>;
};

export const generateDiaryText = async <Result>({
  name,
  instruction,
  schema,
  input,
  parse,
  generateWithFirebase,
}: GenerateDiaryTextParams<Result>): Promise<Result> => {
  const prompt = JSON.stringify(input);
  const config = env.diaryAi;
  if (config.provider === "firebase") {
    return parse(JSON.parse(await generateWithFirebase(prompt)));
  }

  const signal = AbortSignal.timeout(lmStudioTimeoutMs);
  let response: Response;
  try {
    response = await fetch(lmStudioChatPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: instruction },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_schema", json_schema: { name, schema } },
        stream: false,
      }),
      signal,
    });
  } catch {
    throw new LmStudioGenerationError(
      signal.aborted ? "timeout" : "unavailable",
    );
  }

  // Vite returns 500 when the local upstream cannot be reached.
  if (!response.ok) {
    throw new LmStudioGenerationError(
      response.status >= 500 ? "unavailable" : "invalidResponse",
    );
  }

  try {
    const { choices } = completionSchema.parse(await response.json());
    return parse(JSON.parse(choices[0].message.content));
  } catch {
    throw new LmStudioGenerationError(
      signal.aborted ? "timeout" : "invalidResponse",
    );
  }
};
