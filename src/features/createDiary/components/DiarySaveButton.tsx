import { ChevronDown } from "lucide-react";
import type { Ref } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { shortcutLabel } from "@/lib/shortcuts";
import { cn } from "@/lib/utils";

import { canGenerateDiaryIllustration } from "../diarySaveMode";
import type { DiarySaveMode } from "../types";

type CreatePhase = "idle" | "generating" | "saving";

type DiarySaveButtonProps = {
  saveMode: DiarySaveMode;
  createPhase: CreatePhase;
  onSaveModeChange: (saveMode: DiarySaveMode) => void;
  onSave: () => void;
  saveModeLocked?: boolean;
  idleLabel?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  disabled?: boolean;
};

const isDiarySaveMode = (value: string): value is DiarySaveMode =>
  value === "standard" || value === "illustrated";

const getSaveButtonLabel = (
  saveMode: DiarySaveMode,
  createPhase: CreatePhase,
) => {
  if (createPhase === "generating") {
    return saveMode === "illustrated"
      ? "画像を生成中..."
      : "タイトルを生成中...";
  }
  if (createPhase === "saving") return "保存中...";

  return saveMode === "illustrated" ? "絵日記で保存" : "日記を保存";
};

export const DiarySaveButton = ({
  saveMode,
  createPhase,
  onSaveModeChange,
  onSave,
  saveModeLocked = false,
  idleLabel,
  buttonRef,
  disabled = false,
}: DiarySaveButtonProps) => {
  const isCreating = createPhase !== "idle";
  const showSaveModeMenu = canGenerateDiaryIllustration();
  const label =
    !isCreating && idleLabel
      ? idleLabel
      : getSaveButtonLabel(saveMode, createPhase);

  return (
    <div className="flex w-full items-stretch rounded-md shadow-sm sm:w-fit">
      <Button
        ref={buttonRef}
        type="button"
        onClick={onSave}
        title={`${label} (${shortcutLabel("save")})`}
        disabled={disabled || isCreating}
        className={cn(
          "h-11 flex-1 px-4 font-semibold shadow-none focus-visible:z-10 sm:flex-initial sm:px-6",
          showSaveModeMenu && "rounded-r-none",
        )}
      >
        <span aria-live="polite">{label}</span>
      </Button>

      {showSaveModeMenu && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              disabled={disabled || isCreating || saveModeLocked}
              aria-label="保存方法を選択"
              className="h-11 w-11 shrink-0 rounded-l-none border-l border-primary-foreground/20 px-0 shadow-none focus-visible:z-10"
            >
              <ChevronDown className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 p-1.5">
            <DropdownMenuRadioGroup
              value={saveMode}
              onValueChange={(value) => {
                if (isDiarySaveMode(value)) onSaveModeChange(value);
              }}
            >
              <DropdownMenuRadioItem
                value="standard"
                indicator="check"
                className="items-start py-2.5"
              >
                <span className="space-y-0.5">
                  <span className="block font-medium">通常保存</span>
                  <span className="block text-xs text-muted-foreground">
                    画像を生成せず保存
                  </span>
                </span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                value="illustrated"
                indicator="check"
                className="items-start py-2.5"
              >
                <span className="space-y-0.5">
                  <span className="block font-medium">絵日記で保存</span>
                  <span className="block text-xs text-muted-foreground">
                    本文からイラストを生成
                  </span>
                </span>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
};
