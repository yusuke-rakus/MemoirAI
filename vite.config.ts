/// <reference types="vitest/config" />

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";

import {
  lmStudioChatPath,
  resolveDiaryAiConfig,
} from "./src/lib/diaryAiConfig";

export default defineConfig(({ command, mode, isPreview }) => {
  const isDevelopmentServer =
    command === "serve" && mode === "development" && isPreview === false;
  const diaryAi = resolveDiaryAiConfig(
    isDevelopmentServer,
    isDevelopmentServer
      ? loadEnv(mode, __dirname, ["DIARY_AI_", "LM_STUDIO_"])
      : {},
  );

  return {
    plugins: [react(), tailwindcss()],
    define: {
      __DIARY_AI_CONFIG__: JSON.stringify(diaryAi),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 13000,
      strictPort: true,
      proxy:
        diaryAi.provider === "lm-studio"
          ? {
              [`^${lmStudioChatPath}$`]: {
                target: "http://127.0.0.1:1234",
                changeOrigin: true,
                rewrite: () => "/v1/chat/completions",
              },
            }
          : undefined,
    },
    test: {
      environment: "jsdom",
      environmentOptions: {
        jsdom: {
          url: "https://memoir.test/",
        },
      },
      setupFiles: "./src/test/setup.ts",
      clearMocks: true,
      restoreMocks: true,
      unstubGlobals: true,
    },
  };
});
