import { format, isSameDay } from "date-fns";
import {
  Ellipsis,
  Loader2,
  Pencil,
  Share2,
  Tag,
  Trash2,
  Unlink,
} from "lucide-react";
import { useIsPresent } from "motion/react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";

import { CopyLinkLabel } from "@/components/shared/diary/CopyLinkLabel";
import { DiaryMarkdown } from "@/components/shared/diary/DiaryMarkdown";
import LineIcon from "@/components/shared/Icons/LineIcon";
import XIcon from "@/components/shared/Icons/XIcon";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PATHS } from "@/constants/path";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import {
  formatDiaryUpdatedAt,
  getDiaryUpdatedAt,
} from "@/lib/formatDiaryUpdatedAt";
import { cn } from "@/lib/utils";
import type { Diary } from "@/types/diary/diary";

import { DiaryTag } from "../../createDiary/components/DiaryTag";
import {
  type DiaryPreviewMutationValues,
  useDiaryPreviewActions,
} from "../hooks/useDiaryPreviewActions";
import { useShareDiary } from "../hooks/useShareDiary";
import { findDiaryTheme } from "../lib/diaryThemes";
import { DiaryDeleteDialog } from "./DiaryDeleteDialog";
import { DiaryEditDialog } from "./DiaryEditDialog";
import { DiaryImageGrid } from "./DiaryImageGrid";
import { DiaryThemeHeader } from "./DiaryThemeHeader";
import { DiaryUnshareDialog } from "./DiaryUnshareDialog";

type DiaryPreviewCardProps = {
  diary: Diary;
  illustrationIds: string[];
  onCompleted: () => Promise<void>;
};

export const DiaryPreviewCard = ({
  diary,
  illustrationIds,
  onCompleted,
}: DiaryPreviewCardProps) => {
  const navigate = useNavigate();
  const present = useIsPresent();
  const { copiedId, setCopiedId } = useCopyFeedback();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUnshareDialogOpen, setIsUnshareDialogOpen] = useState(false);
  const [failedIllustration, setFailedIllustration] = useState<string | null>(
    null,
  );
  const {
    isSharing,
    isUnsharing,
    isShared,
    isCheckingShareStatus,
    hasShareStatusError,
    checkShareStatus,
    unshareDiary,
    copyShareLink,
    shareToLine,
    shareToX,
  } = useShareDiary(diary);
  const { isUpdating, isDeleting, updateDiary, deleteDiary } =
    useDiaryPreviewActions({
      diary,
      onCompleted,
    });
  const updatedAt = getDiaryUpdatedAt(diary);
  const hasImages = (diary.images?.length ?? 0) > 0;
  const theme = hasImages ? undefined : findDiaryTheme(diary.tags);
  const headerTheme =
    theme?.illustrationSrc === failedIllustration ? undefined : theme;
  const BodyHeader = headerTheme ? "div" : CardHeader;

  const handleUpdate = async (values: DiaryPreviewMutationValues) => {
    const isUpdated = await updateDiary(values);

    if (isUpdated) {
      setIsEditDialogOpen(false);

      if (isSameDay(values.date, diary.date.toDate())) {
        await onCompleted();
        return;
      }

      const dateString = format(values.date, "yyyy-MM-dd");
      navigate(`${PATHS.diaries.path}/${dateString}`);
    }
  };

  const handleDelete = async () => {
    const isDeleted = await deleteDiary();

    if (isDeleted) {
      setIsDeleteDialogOpen(false);
    }
  };

  const handleUnshare = async () => {
    const isUnshared = await unshareDiary();

    if (isUnshared) {
      setIsUnshareDialogOpen(false);
    }
  };

  const handleEditSelect = useCallback(() => {
    setIsMenuOpen(false);
    requestAnimationFrame(() => setIsEditDialogOpen(true));
  }, []);

  const handleDeleteSelect = useCallback(() => {
    setIsMenuOpen(false);
    requestAnimationFrame(() => setIsDeleteDialogOpen(true));
  }, []);

  const handleUnshareSelect = useCallback(() => {
    setIsMenuOpen(false);
    requestAnimationFrame(() => setIsUnshareDialogOpen(true));
  }, []);

  return (
    <>
      <Card
        className={cn(
          "overflow-hidden",
          hasImages || headerTheme ? "pt-0 pb-3" : "py-3",
          headerTheme && "gap-4",
        )}
      >
        {hasImages && (
          <CardContent className="px-0 pb-0">
            <DiaryImageGrid
              images={diary.images}
              illustrationIds={illustrationIds}
            />
          </CardContent>
        )}
        {headerTheme && (
          <DiaryThemeHeader
            title={diary.title}
            theme={headerTheme}
            onIllustrationError={setFailedIllustration}
          />
        )}
        <CardContent
          className={cn(
            "flex flex-col gap-3",
            headerTheme && "grid grid-cols-[minmax(0,1fr)_auto] gap-x-2",
          )}
        >
          <BodyHeader
            className={cn(
              "flex flex-row items-start justify-between gap-2 px-0",
              headerTheme && "col-start-2 row-start-1",
            )}
          >
            {!headerTheme && (
              <CardTitle className="wrap-anywhere">{diary.title}</CardTitle>
            )}
            <DropdownMenu
              modal={false}
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="日記の操作メニューを開く"
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-fit p-2">
                <DropdownMenuSub
                  onOpenChange={(open) => {
                    if (open) {
                      void checkShareStatus();
                    }
                  }}
                >
                  <DropdownMenuSubTrigger
                    className="justify-start"
                    disabled={isSharing}
                  >
                    {isSharing ? (
                      <Loader2 className="mr-2 h-4 w-4 flex-shrink-0 animate-spin" />
                    ) : (
                      <Share2 className="mr-2 h-4 w-4 flex-shrink-0" />
                    )}
                    共有
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                        リンクで共有
                      </DropdownMenuLabel>
                      <DropdownMenuItem
                        className="justify-start"
                        disabled={isSharing}
                        onSelect={(event) => {
                          event.preventDefault();
                          setCopiedId(null);
                          void copyShareLink(() => setCopiedId(diary.id));
                        }}
                      >
                        <CopyLinkLabel copied={copiedId === diary.id} />
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                        SNSで共有
                      </DropdownMenuLabel>
                      <DropdownMenuItem
                        className="justify-start"
                        disabled={isSharing}
                        onSelect={() => {
                          void shareToLine();
                        }}
                      >
                        <LineIcon />
                        LINEで送る
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="justify-start"
                        disabled={isSharing}
                        onSelect={() => {
                          void shareToX();
                        }}
                      >
                        <XIcon />
                        Xで共有
                      </DropdownMenuItem>
                      {isCheckingShareStatus && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem disabled>
                            <Loader2 className="animate-spin" />
                            共有状態を確認中...
                          </DropdownMenuItem>
                        </>
                      )}
                      {hasShareStatusError && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem disabled>
                            共有状態を確認できません
                          </DropdownMenuItem>
                        </>
                      )}
                      {isShared && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="justify-start"
                            variant="destructive"
                            onSelect={(event) => {
                              event.preventDefault();
                              handleUnshareSelect();
                            }}
                          >
                            <Unlink />
                            共有を停止
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuItem
                  className="justify-start"
                  disabled={isUpdating || isDeleting}
                  onSelect={(event) => {
                    event.preventDefault();
                    handleEditSelect();
                  }}
                >
                  <Pencil />
                  編集
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="justify-start"
                  disabled={isUpdating || isDeleting}
                  variant="destructive"
                  onSelect={(event) => {
                    event.preventDefault();
                    handleDeleteSelect();
                  }}
                >
                  <Trash2 />
                  削除
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </BodyHeader>
          <CardContent
            className={cn(
              "px-2",
              headerTheme && "col-start-1 row-start-1 pr-0",
            )}
          >
            <DiaryMarkdown>{diary.content}</DiaryMarkdown>
          </CardContent>
          <CardFooter
            className={cn(
              "flex items-end gap-3 p-0",
              headerTheme && "col-span-2",
            )}
          >
            {diary.tags.length >= 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-muted-foreground" />
                {diary.tags.map((tag, i) => (
                  <DiaryTag key={`${tag.name}-${i}`} tag={tag} />
                ))}
              </div>
            )}
            <time
              dateTime={updatedAt.toISOString()}
              className="ml-auto shrink-0 text-xs text-muted-foreground/60"
            >
              {formatDiaryUpdatedAt(diary)}
            </time>
          </CardFooter>
        </CardContent>
      </Card>
      <DiaryEditDialog
        diary={diary}
        isOpen={isEditDialogOpen}
        isSubmitting={isUpdating}
        onOpenChange={setIsEditDialogOpen}
        onSubmit={handleUpdate}
      />
      <DiaryDeleteDialog
        title={diary.title}
        isOpen={present && isDeleteDialogOpen}
        isDeleting={isDeleting}
        onOpenChange={setIsDeleteDialogOpen}
        onDelete={handleDelete}
      />
      <DiaryUnshareDialog
        title={diary.title}
        isOpen={isUnshareDialogOpen}
        isUnsharing={isUnsharing}
        onOpenChange={setIsUnshareDialogOpen}
        onUnshare={handleUnshare}
      />
    </>
  );
};
