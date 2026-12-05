import { env } from "@/lib/env";

import type { DiarySaveMode } from "./types";

export const canGenerateDiaryIllustration = () =>
  env.diaryAi.provider === "firebase";

export const assertDiarySaveModeAvailable = (mode: DiarySaveMode) => {
  if (mode === "illustrated" && !canGenerateDiaryIllustration()) {
    throw new Error("LM Studioを使用中は通常保存のみ利用できます。");
  }
};
