import {
  act,
  renderHook as baseRenderHook,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DiaryAiConfig } from "@/lib/diaryAiConfig";
import { createDiaryImageError } from "@/lib/diaryImageError";
import { QueryTestProvider } from "@/test/QueryTestProvider";
import type { ActiveUserMemoryContext } from "@/types/memory";

import { getDiarySaveErrorMessage, useCreateDiary } from "../useCreateDiary";

const renderHook = <Result>(callback: () => Result) =>
  baseRenderHook(callback, { wrapper: QueryTestProvider });

const mocks = vi.hoisted(() => ({
  diaryAi: { provider: "firebase" } as DiaryAiConfig,
  cards: [] as Array<{
    id: string;
    title: string;
    body: string;
    tags: Array<{ name: string; color: "default" }>;
    images: Array<{ id: string; file: File; previewUrl: string }>;
    date: Date;
    isCollapsed: boolean;
    isRemoving: boolean;
  }>,
  add: vi.fn(),
  upload: vi.fn(),
  deleteMany: vi.fn(),
  generateIllustration: vi.fn(),
  generateTitle: vi.fn(),
  extractMemory: vi.fn(),
  getMemory: vi.fn(),
  mergeMemory: vi.fn(),
  generateId: vi.fn(),
}));

vi.mock("@/contexts/LocalUserContext", () => ({
  useLocalUser: () => ({ localUser: { uid: "user-1" } }),
}));

vi.mock("../useDiaryCard", () => ({
  useDiaryCard: () => ({ cards: mocks.cards }),
}));

vi.mock("@/lib/generateId", () => ({
  generateDiaryId: mocks.generateId,
}));

vi.mock("@/firebase/models/createDiarySchema", () => ({
  diaryTitleInstruction: "system instruction",
  diaryTitleModel: { generateContent: mocks.generateTitle },
  diaryTitleSchema: {},
}));

vi.mock("@/firebase/models/memoryExtractionSchema", () => ({
  memoryExtractionInstruction: "system instruction",
  memoryExtractionModel: { generateContent: mocks.extractMemory },
  memoryExtractionSchema: {},
}));

vi.mock("@/lib/env", () => ({
  env: {
    get diaryAi() {
      return mocks.diaryAi;
    },
  },
}));

vi.mock("@/lib/service/diaryClient", () => ({
  DiaryClient: { add: mocks.add },
}));

vi.mock("@/lib/service/diaryImageClient", () => ({
  DiaryImageClient: {
    upload: mocks.upload,
    deleteMany: mocks.deleteMany,
  },
}));

vi.mock("@/lib/service/diaryIllustrationClient", () => ({
  DiaryIllustrationError: class DiaryIllustrationError extends Error {},
  DiaryIllustrationClient: { generate: mocks.generateIllustration },
}));

vi.mock("@/lib/service/userMemoryClient", () => ({
  UserMemoryClient: {
    getActiveMemoryContext: mocks.getMemory,
    mergeExtractedMemory: mocks.mergeMemory,
  },
}));

const createCard = (body: string, files: File[] = []) => ({
  id: `card-${body}`,
  title: "",
  body,
  tags: [{ name: "散歩", color: "default" as const }],
  images: files.map((file, index) => ({
    id: `image-${index}`,
    file,
    previewUrl: `blob:${index}`,
  })),
  date: new Date("2026-08-20T00:00:00+09:00"),
  isCollapsed: false,
  isRemoving: false,
});

const createDeferred = <T>() => {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
};

const memoryContext: ActiveUserMemoryContext = {
  profileFacts: [
    {
      id: "profile-1",
      key: "location",
      value: "東京で暮らしている",
      confidence: 0.95,
    },
  ],
  preferences: [
    {
      id: "preference-1",
      value: "青色が好き",
      confidence: 0.9,
    },
  ],
  people: [],
};

beforeEach(() => {
  mocks.diaryAi = { provider: "firebase" };
  mocks.cards = [];
  Object.values(mocks).forEach((value) => {
    if (typeof value === "function" && "mockReset" in value) {
      value.mockReset();
    }
  });
  let id = 0;
  mocks.generateId.mockImplementation(() => `diary-${++id}`);
  mocks.generateTitle.mockResolvedValue({
    response: { text: () => JSON.stringify({ title: "🌸 春の散歩" }) },
  });
  mocks.extractMemory.mockResolvedValue({
    response: { text: () => "{}" },
  });
  mocks.getMemory.mockResolvedValue(null);
  mocks.mergeMemory.mockResolvedValue(undefined);
  mocks.add.mockResolvedValue(undefined);
  mocks.deleteMany.mockResolvedValue(undefined);
  mocks.upload.mockImplementation(({ file }: { file: File }) =>
    Promise.resolve({
      id: file.name,
      storagePath: `path/${file.name}`,
      downloadURL: `https://example.test/${file.name}`,
      width: 100,
      height: 75,
      contentType: file.type,
    }),
  );
});

describe("useCreateDiary", () => {
  it("LM Studioでは絵日記を生成や書き込みの前に拒否する", async () => {
    mocks.diaryAi = { provider: "lm-studio", model: "local-test" };
    mocks.cards = [createCard("桜を見ました")];
    const { result } = renderHook(() => useCreateDiary());

    await expect(result.current.onSave("illustrated")).rejects.toThrow(
      "通常保存のみ",
    );
    expect(mocks.getMemory).not.toHaveBeenCalled();
    expect(mocks.generateTitle).not.toHaveBeenCalled();
    expect(mocks.generateIllustration).not.toHaveBeenCalled();
    expect(mocks.add).not.toHaveBeenCalled();
  });

  it("長期記憶の形式が不正でも日記を保存する", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.cards = [createCard("桜を見ました")];
    mocks.extractMemory.mockResolvedValue({
      response: {
        text: () => '{"preferences":[{"value":"桜","confidence":"高"}]}',
      },
    });
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => result.current.onSave("standard"));
    expect(mocks.add).toHaveBeenCalledTimes(1);
    expect(mocks.mergeMemory).not.toHaveBeenCalled();
  });

  it("通常保存の生成と保存の進行状態を公開する", async () => {
    mocks.cards = [createCard("桜を見ました")];
    const title = createDeferred<{
      response: { text: () => string };
    }>();
    const add = createDeferred<void>();
    mocks.generateTitle.mockReturnValue(title.promise);
    mocks.add.mockReturnValue(add.promise);
    const { result } = renderHook(() => useCreateDiary());
    let savePromise!: Promise<string[]>;

    await act(async () => {
      savePromise = result.current.onSave("standard");
      await Promise.resolve();
    });

    expect(result.current.creationProgress).toEqual({
      saveMode: "standard",
      metadata: "active",
      illustration: null,
      persistence: "pending",
    });

    title.resolve({
      response: { text: () => JSON.stringify({ title: "🌸 春の散歩" }) },
    });

    await waitFor(() => {
      expect(result.current.creationProgress).toEqual({
        saveMode: "standard",
        metadata: "complete",
        illustration: null,
        persistence: "active",
      });
    });

    add.resolve();
    await act(async () => savePromise);

    expect(result.current.creationProgress).toBeNull();
  });

  it("絵日記の画像が先に完成した場合も工程ごとに完了を反映する", async () => {
    mocks.cards = [createCard("桜を見ました")];
    const title = createDeferred<{
      response: { text: () => string };
    }>();
    const illustration = createDeferred<File>();
    const add = createDeferred<void>();
    mocks.generateTitle.mockReturnValue(title.promise);
    mocks.generateIllustration.mockReturnValue(illustration.promise);
    mocks.add.mockReturnValue(add.promise);
    const { result } = renderHook(() => useCreateDiary());
    let savePromise!: Promise<string[]>;

    await act(async () => {
      savePromise = result.current.onSave("illustrated");
      await Promise.resolve();
    });

    illustration.resolve(
      new File(["generated"], "generated.png", { type: "image/png" }),
    );

    await waitFor(() => {
      expect(result.current.creationProgress).toMatchObject({
        metadata: "active",
        illustration: "complete",
        persistence: "pending",
      });
    });

    title.resolve({
      response: { text: () => JSON.stringify({ title: "🌸 春の散歩" }) },
    });

    await waitFor(() => {
      expect(result.current.creationProgress).toMatchObject({
        metadata: "complete",
        illustration: "complete",
        persistence: "active",
      });
    });

    add.resolve();
    await act(async () => savePromise);

    expect(result.current.creationProgress).toBeNull();
  });

  it("通常保存では画像生成を呼ばない", async () => {
    mocks.cards = [createCard("桜を見ました"), createCard("本を読みました")];
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => {
      await result.current.onSave("standard");
    });

    expect(mocks.generateIllustration).not.toHaveBeenCalled();
    expect(mocks.add).toHaveBeenCalledTimes(2);
  });

  it("本文のある各セクションに1枚生成する", async () => {
    mocks.cards = [
      createCard("桜を見ました"),
      createCard("   "),
      createCard("本を読みました"),
    ];
    mocks.generateIllustration.mockResolvedValue(
      new File(["generated"], "generated.png", { type: "image/png" }),
    );
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => {
      await result.current.onSave("illustrated");
    });

    expect(mocks.generateIllustration).toHaveBeenCalledTimes(2);
    expect(mocks.add).toHaveBeenCalledTimes(2);
  });

  it("Markdown本文を変更せずに保存する", async () => {
    const markdown = "## 今日の記録\n\n**大切な出来事**を書いた。";
    mocks.cards = [createCard(markdown)];
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => {
      await result.current.onSave("standard");
    });

    expect(mocks.add).toHaveBeenCalledWith(
      expect.objectContaining({ content: markdown }),
    );
  });

  it("保存済みメモリを1回取得して各セクションの画像生成へ渡す", async () => {
    mocks.cards = [createCard("桜を見ました"), createCard("本を読みました")];
    mocks.getMemory.mockResolvedValue(memoryContext);
    mocks.generateIllustration.mockResolvedValue(
      new File(["generated"], "generated.png", { type: "image/png" }),
    );
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => {
      await result.current.onSave("illustrated");
    });

    expect(mocks.getMemory).toHaveBeenCalledOnce();
    expect(mocks.generateIllustration).toHaveBeenNthCalledWith(1, {
      content: "桜を見ました",
      tags: ["散歩"],
      memoryContext,
    });
    expect(mocks.generateIllustration).toHaveBeenNthCalledWith(2, {
      content: "本を読みました",
      tags: ["散歩"],
      memoryContext,
    });
  });

  it("メモリ取得失敗時はnullを渡して絵日記保存を続行する", async () => {
    mocks.cards = [createCard("桜を見ました")];
    mocks.getMemory.mockRejectedValue(new Error("memory failed"));
    mocks.generateIllustration.mockResolvedValue(
      new File(["generated"], "generated.png", { type: "image/png" }),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => {
      await result.current.onSave("illustrated");
    });

    expect(mocks.generateIllustration).toHaveBeenCalledWith({
      content: "桜を見ました",
      tags: ["散歩"],
      memoryContext: null,
    });
    expect(mocks.add).toHaveBeenCalledOnce();
  });

  it("生成画像を手動画像より先にアップロードする", async () => {
    const manual = new File(["manual"], "manual.jpg", { type: "image/jpeg" });
    const generated = new File(["generated"], "generated.png", {
      type: "image/png",
    });
    mocks.cards = [createCard("桜を見ました", [manual])];
    mocks.generateIllustration.mockResolvedValue(generated);
    const { result } = renderHook(() => useCreateDiary());

    await act(async () => {
      await expect(result.current.onSave("illustrated")).resolves.toEqual([
        "generated.png",
      ]);
    });

    expect(mocks.upload).toHaveBeenCalledTimes(2);
    expect(mocks.upload.mock.calls[0]?.[0]).toMatchObject({ file: generated });
    expect(mocks.upload.mock.calls[1]?.[0]).toMatchObject({ file: manual });
    expect(
      mocks.add.mock.calls[0]?.[0].images.map(({ id }: { id: string }) => id),
    ).toEqual(["generated.png", "manual.jpg"]);
  });

  it("手動画像が2枚ある場合はAI・Storage・Firestoreを呼ばない", async () => {
    mocks.cards = [
      createCard("桜を見ました", [
        new File(["1"], "one.jpg", { type: "image/jpeg" }),
        new File(["2"], "two.jpg", { type: "image/jpeg" }),
      ]),
    ];
    const { result } = renderHook(() => useCreateDiary());

    await expect(
      act(async () => {
        await result.current.onSave("illustrated");
      }),
    ).rejects.toThrow("生成画像を追加するには画像を1枚削除してください");

    expect(mocks.generateIllustration).not.toHaveBeenCalled();
    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.add).not.toHaveBeenCalled();
  });

  it("生成失敗時はFirestore・Storageへ書き込まずエラーを返す", async () => {
    mocks.cards = [createCard("桜を見ました")];
    const error = new Error("generation failed");
    mocks.generateIllustration.mockRejectedValue(error);
    const { result } = renderHook(() => useCreateDiary());

    await expect(
      act(async () => {
        await result.current.onSave("illustrated");
      }),
    ).rejects.toBe(error);

    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.add).not.toHaveBeenCalled();
    expect(getDiarySaveErrorMessage(error)).toBe("日記の作成に失敗しました");
    expect(result.current.creationProgress).toBeNull();
  });

  it("タイトル生成失敗時もStorage・Firestoreを実行しない", async () => {
    mocks.cards = [createCard("桜を見ました")];
    mocks.generateTitle.mockRejectedValue(new Error("title failed"));
    mocks.generateIllustration.mockResolvedValue(
      new File(["generated"], "generated.png", { type: "image/png" }),
    );
    const { result } = renderHook(() => useCreateDiary());

    await expect(
      act(async () => {
        await result.current.onSave("illustrated");
      }),
    ).rejects.toThrow("title failed");

    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.add).not.toHaveBeenCalled();
    expect(result.current.creationProgress).toBeNull();
  });

  it("画像アップロード失敗時は保存工程を閉じてFirestoreを実行しない", async () => {
    const manual = new File(["manual"], "manual.jpg", { type: "image/jpeg" });
    mocks.cards = [createCard("桜を見ました", [manual])];
    mocks.upload.mockRejectedValue(new Error("upload failed"));
    const { result } = renderHook(() => useCreateDiary());

    await expect(
      act(async () => {
        await result.current.onSave("standard");
      }),
    ).rejects.toThrow("upload failed");

    expect(mocks.add).not.toHaveBeenCalled();
    expect(result.current.creationProgress).toBeNull();
  });

  it("Firestore保存失敗時は生成画像を含むアップロード済み画像を削除する", async () => {
    const manual = new File(["manual"], "manual.jpg", { type: "image/jpeg" });
    mocks.cards = [createCard("桜を見ました", [manual])];
    mocks.generateIllustration.mockResolvedValue(
      new File(["generated"], "generated.png", { type: "image/png" }),
    );
    mocks.add.mockRejectedValue(new Error("firestore failed"));
    const { result } = renderHook(() => useCreateDiary());

    await expect(
      act(async () => {
        await result.current.onSave("illustrated");
      }),
    ).rejects.toThrow("firestore failed");

    expect(mocks.deleteMany).toHaveBeenCalledWith([
      expect.objectContaining({ id: "generated.png" }),
      expect.objectContaining({ id: "manual.jpg" }),
    ]);
    expect(result.current.creationProgress).toBeNull();
  });
});

describe("画像保存失敗", () => {
  it.each([
    [
      createDiaryImageError(
        "load-failed",
        "load failed",
        undefined,
        "image/heic",
      ),
      "このHEIC/HEIF画像を読み込めませんでした。JPEGまたはPNGに変換して追加してください",
    ],
    [
      createDiaryImageError("conversion-failed", "convert failed"),
      "画像を変換できませんでした。JPEGまたはPNGに変換するか、画像を小さくして追加してください",
    ],
    [
      createDiaryImageError("size-limit", "size failed"),
      "画像を保存可能なサイズまで圧縮できませんでした。画像を小さくして追加してください",
    ],
    [new Error("network failed"), "日記の作成に失敗しました"],
  ])("%sを表示用の文言に変換し入力を維持する", async (error, message) => {
    const files = [
      new File(["first"], "first.jpg", { type: "image/jpeg" }),
      new File(["second"], "second.heic", { type: "image/heic" }),
    ];
    mocks.cards = [createCard("残す本文", files)];
    const originalCards = mocks.cards;
    const uploaded = { id: "uploaded-first" };
    mocks.upload.mockResolvedValueOnce(uploaded).mockRejectedValueOnce(error);
    const { result } = renderHook(() => useCreateDiary());
    await act(async () => {
      await expect(result.current.onSave("standard")).rejects.toBe(error);
    });
    expect(getDiarySaveErrorMessage(error)).toBe(message);
    expect(mocks.deleteMany).toHaveBeenCalledExactlyOnceWith([uploaded]);
    expect(mocks.add).not.toHaveBeenCalled();
    expect(mocks.cards).toBe(originalCards);
    expect(mocks.cards[0].images.map((image) => image.file)).toEqual(files);
    expect(result.current.creationProgress).toBeNull();
  });
});
