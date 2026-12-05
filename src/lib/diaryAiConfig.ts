export type DiaryAiConfig =
  { provider: "firebase" } | { provider: "lm-studio"; model: string };

export const lmStudioChatPath = "/__local-ai/chat/completions";

export const resolveDiaryAiConfig = (
  isDevelopmentServer: boolean,
  env: { DIARY_AI_PROVIDER?: string; LM_STUDIO_MODEL?: string },
): DiaryAiConfig => {
  if (!isDevelopmentServer) return { provider: "firebase" };

  const provider = env.DIARY_AI_PROVIDER?.trim() || "firebase";
  if (provider === "firebase") return { provider };
  if (provider !== "lm-studio") {
    throw new Error("DIARY_AI_PROVIDER must be firebase or lm-studio");
  }

  const model = env.LM_STUDIO_MODEL?.trim();
  if (!model) {
    throw new Error(
      "LM_STUDIO_MODEL is required when DIARY_AI_PROVIDER=lm-studio",
    );
  }
  return { provider, model };
};
