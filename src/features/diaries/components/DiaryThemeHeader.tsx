import { CardHeader, CardTitle } from "@/components/ui/card";

import type { DiaryTheme } from "../lib/diaryThemes";

type DiaryThemeHeaderProps = {
  title: string;
  theme: DiaryTheme;
  onIllustrationError: (src: string) => void;
};

export const DiaryThemeHeader = ({
  title,
  theme,
  onIllustrationError,
}: DiaryThemeHeaderProps) => (
  <CardHeader
    className="grid min-h-24 grid-cols-[minmax(0,1fr)_38%] grid-rows-1 items-center gap-3 pr-0 pl-6 text-card-foreground sm:min-h-28 dark:text-card"
    style={{ backgroundColor: theme.backgroundColor }}
  >
    <CardTitle className="py-3 leading-snug wrap-anywhere sm:text-lg">
      {title}
    </CardTitle>
    <img
      src={theme.illustrationSrc}
      alt=""
      aria-hidden="true"
      width={240}
      height={120}
      draggable={false}
      className="pointer-events-none h-auto w-full max-w-56 justify-self-center select-none"
      onError={() => onIllustrationError(theme.illustrationSrc)}
    />
  </CardHeader>
);
