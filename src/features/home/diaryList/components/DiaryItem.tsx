import { format } from "date-fns";
import { Tag } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Link, useLocation, useViewTransitionState } from "react-router-dom";

import { DiaryMarkdown } from "@/components/shared/diary/DiaryMarkdown";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PATHS } from "@/constants/path";
import { useTransitionNavigate } from "@/contexts/TransitionNavigation";
import {
  formatDiaryUpdatedAt,
  getDiaryUpdatedAt,
} from "@/lib/formatDiaryUpdatedAt";
import { getDiaryImageAspectRatio } from "@/lib/getDiaryImageAspectRatio";
import type { Diary } from "@/types/diary/diary";
import type { DiaryDetailNavigationState } from "@/types/diary/navigation";

import { DayIcon } from "./DayIcon";
import { DiaryTag } from "./DiaryTag";

type DiaryItemProps = {
  diary: Diary;
  compact?: boolean;
};

export const DiaryItem = (props: DiaryItemProps) => {
  const { diary, compact = false } = props;
  const location = useLocation();
  const updatedAt = getDiaryUpdatedAt(diary);

  const dateStr = format(diary.date.toDate(), "yyyy-MM-dd");
  const destination = `${PATHS.diaries.path}/${dateStr}`;
  const reduced = useReducedMotion();
  const navigate = useTransitionNavigate();
  const transitioning = useViewTransitionState(destination);
  const state = {
    diaryId: diary.id,
    returnTo: location.pathname,
  } satisfies DiaryDetailNavigationState;

  return (
    <Link
      to={destination}
      onClick={(event) => {
        if (
          reduced ||
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        void navigate(destination, { state, viewTransition: true });
      }}
      style={
        transitioning
          ? { viewTransitionName: `diary-${CSS.escape(diary.id)}` }
          : undefined
      }
      state={state}
      className="block rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex rounded-sm p-2 transition-all hover:bg-ring/10">
        <DayIcon date={diary.date.toDate()} />
        <div className="mx-2 min-w-0 flex-1">
          <CardHeader className="mb-2 w-full p-0">
            <CardTitle className="text-lg">{diary.title}</CardTitle>
          </CardHeader>
          <CardContent className="mb-4 p-0">
            <p
              className={
                compact
                  ? "line-clamp-1 text-sm text-muted-foreground"
                  : "line-clamp-4 text-sm leading-relaxed text-foreground/80"
              }
            >
              <DiaryMarkdown variant="excerpt">{diary.content}</DiaryMarkdown>
            </p>
            {!compact && diary.images && diary.images.length > 0 && (
              <div className="grid grid-cols-3 items-start gap-2 pt-3 sm:grid-cols-4">
                {diary.images.map((image, index) => (
                  <AspectRatio
                    key={image.id}
                    ratio={getDiaryImageAspectRatio(image)}
                    className="overflow-hidden rounded-md bg-muted"
                  >
                    <img
                      src={image.downloadURL}
                      alt={`日記の画像 ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </AspectRatio>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-wrap items-end gap-3 p-0">
            {diary.tags && diary.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-ring" />
                {diary.tags.map((tag, i) => (
                  <DiaryTag key={i} tag={tag} />
                ))}
              </div>
            )}
            <time
              dateTime={updatedAt.toISOString()}
              className="ml-auto shrink-0 text-xs text-muted-foreground"
            >
              {formatDiaryUpdatedAt(diary)}
            </time>
          </CardFooter>
        </div>
      </div>
    </Link>
  );
};
