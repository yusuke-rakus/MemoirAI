import { beforeEach, describe, expect, it, vi } from "vitest";

import { lmStudioChatPath } from "@/lib/diaryAiConfig";

import { DiaryMemoryClient } from "../diaryMemoryClient";
import { DiaryMetadataClient } from "../diaryMetadataClient";

const generateContent = vi.hoisted(() => vi.fn());

vi.mock("@/firebase/models/models", () => ({
  ai: {},
  DEFAULT_MODEL: "gemini",
}));
vi.mock("firebase/ai", () => ({
  getGenerativeModel: () => ({ generateContent }),
}));
vi.mock("@/lib/env", () => ({
  env: { diaryAi: { provider: "lm-studio", model: "local-test" } },
}));

const completion = (content: string) =>
  Response.json({ choices: [{ message: { content } }] });

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

describe("LM Studioの日記生成", () => {
  it("タイトルと長期記憶の両方をJSON Schema付きで送る", async () => {
    const memory = { preferences: [{ value: "紅茶が好き", confidence: 0.9 }] };
    fetchMock
      .mockResolvedValueOnce(completion('{"title":"☕ 紅茶の時間"}'))
      .mockResolvedValueOnce(completion(JSON.stringify(memory)));

    await expect(
      DiaryMetadataClient.generate("紅茶が好きです", ["飲み物"], null),
    ).resolves.toEqual({ title: "☕ 紅茶の時間", tags: [] });
    await expect(
      DiaryMemoryClient.extract("紅茶が好きです", null),
    ).resolves.toEqual(memory);

    for (const [url, init] of fetchMock.mock.calls) {
      expect(url).toBe(lmStudioChatPath);
      expect(init?.method).toBe("POST");
      expect(JSON.parse(String(init?.body))).toMatchObject({
        model: "local-test",
        messages: [
          { role: "system", content: expect.stringContaining("日記") },
          { role: "user", content: expect.stringContaining("紅茶が好きです") },
        ],
        response_format: { type: "json_schema" },
      });
    }
    const [metadataRequest, memoryRequest] = fetchMock.mock.calls.map(
      ([, init]) => JSON.parse(String(init?.body)),
    );
    expect(metadataRequest.response_format.json_schema).toMatchObject({
      name: "diary_metadata",
      schema: { required: ["title"] },
    });
    expect(memoryRequest.response_format.json_schema).toMatchObject({
      name: "diary_memory",
      schema: { properties: { preferences: { type: "array" } } },
    });
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("接続に失敗した場合はFirebaseに送信しない", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    await expect(
      DiaryMetadataClient.generate("本文", [], null),
    ).rejects.toThrow("LM Studioに接続できません");
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("モデルが不正な長期記憶を返した場合はエラーにする", async () => {
    fetchMock.mockResolvedValue(completion('{"people":[{"name":1}]}'));

    await expect(DiaryMemoryClient.extract("本文", null)).rejects.toThrow(
      "構造化出力",
    );
    expect(generateContent).not.toHaveBeenCalled();
  });
});
