import { format } from "date-fns";
import { ChevronLeft } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";

import { DiaryCardSkeleton } from "@/components/shared/diary/DiaryCardSkeleton";
import { Button } from "@/components/ui/button";
import { FadeContent } from "@/components/ui/fade-content";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { DiaryDetailNavigationState } from "@/types/diary/navigation";

import { useFetchDiary } from "../hooks/useFetchDiary";
import { useDiaryDetailStore } from "../provider/diaryDetailContext";
import { DiaryPreviewCard } from "./DiaryPreviewCard";
import { EmptyDiaries } from "./EmptyDiaries";

const RETURN_PATH_PATTERN = /^\/(?:diaries|calendar)\/\d{4}\/(?:[1-9]|1[0-2])$/;

const getReturnTo = (state: unknown) => {
  if (typeof state !== "object" || state === null || !("returnTo" in state)) {
    return null;
  }

  const { returnTo } = state as DiaryDetailNavigationState;
  return typeof returnTo === "string" && RETURN_PATH_PATTERN.test(returnTo)
    ? returnTo
    : null;
};

export const DiariesView = () => {
  const { date } = useDiaryDetailStore();
  const { diaries, refetch, isLoading, error } = useFetchDiary();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = getReturnTo(location.state);
  const reduced = useReducedMotion();
  const state = location.state as DiaryDetailNavigationState | null;
  const selectedId =
    returnTo && typeof state?.diaryId === "string" ? state.diaryId : null;
  const transitionName =
    selectedId && !reduced ? `diary-${CSS.escape(selectedId)}` : undefined;
  const illustrationIds = Array.isArray(state?.illustrationIds)
    ? state.illustrationIds
    : [];

  return (
    <div
      className={cn(
        "mx-auto mb-10 flex max-w-2xl flex-col gap-4",
        returnTo ? "pt-4" : "pt-8",
      )}
    >
      {returnTo && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="-ml-1 self-start text-muted-foreground"
          onClick={() => navigate(returnTo, { replace: true })}
        >
          <ChevronLeft aria-hidden="true" />
          戻る
        </Button>
      )}
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-bold">{format(date, "yyyy年M月d日")}</h2>
        {isLoading ? (
          <Skeleton aria-hidden="true" className="h-5 w-52" />
        ) : (
          <p className="text-sm text-muted-foreground">
            {diaries.length > 0 &&
              `この日は ${diaries.length} 件の記録があります`}
          </p>
        )}
      </div>
      <div>
        {isLoading ? (
          <div
            style={{ viewTransitionName: transitionName }}
            role="status"
            aria-label="日記を読み込み中"
            aria-busy="true"
          >
            <span className="sr-only">日記を読み込み中です</span>
            <DiaryCardSkeleton showActions />
          </div>
        ) : error ? (
          <div role="alert" className="space-y-3">
            <p>日記を読み込めませんでした。通信状態を確認してください。</p>
            <Button variant="outline" onClick={() => void refetch()}>
              再試行
            </Button>
          </div>
        ) : (
          <FadeContent key={format(date, "yyyy-MM-dd")}>
            <AnimatePresence initial={false}>
              {diaries.map((diary) => (
                <motion.div
                  key={diary.id}
                  style={{
                    viewTransitionName:
                      diary.id === selectedId ? transitionName : undefined,
                  }}
                  className="origin-top not-last:pb-4"
                  exit={
                    reduced
                      ? undefined
                      : {
                          opacity: 0,
                          scale: 0.96,
                          height: 0,
                          paddingBottom: 0,
                          overflow: "hidden",
                        }
                  }
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <DiaryPreviewCard
                    diary={diary}
                    illustrationIds={illustrationIds}
                    onCompleted={refetch}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            {diaries.length === 0 && <EmptyDiaries />}
          </FadeContent>
        )}
      </div>
    </div>
  );
};
