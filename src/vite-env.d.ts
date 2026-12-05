/// <reference types="vite/client" />

import type { DiaryAiConfig } from "./lib/diaryAiConfig";

declare global {
  const __DIARY_AI_CONFIG__: DiaryAiConfig;

  interface ImportMetaEnv {
    readonly VITE_APP_NAME: string;
    readonly VITE_DIARY_IMAGE_MODEL?: string;
    readonly VITE_DIARY_IMAGE_SIZE?: string;
    readonly VITE_RECAPTCHA_ENTERPRISE_SITE_KEY?: string;
  }
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
