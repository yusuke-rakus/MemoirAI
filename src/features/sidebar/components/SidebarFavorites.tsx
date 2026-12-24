import { ChevronDown, Loader2, MessageSquareDashed } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";
import { PATHS } from "@/constants/path";

import { useFetchFavoriteDiaries } from "../hooks/useFetchFavoriteDiaries";

const FavoriteItem = motion.create(SidebarMenuSubItem);

export const SidebarFavorites = () => {
  const reduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const { isMobile, setOpenMobile } = useSidebar();
  const { favoriteDiaries, isLoading, isLoadingMore, hasMore, loadMore } =
    useFetchFavoriteDiaries(isOpen);

  const handleNavigation = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="group/collapsible"
    >
      <SidebarGroup className="p-0">
        <SidebarGroupLabel asChild>
          <CollapsibleTrigger className="w-full cursor-pointer">
            お気に入り
            <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
          </CollapsibleTrigger>
        </SidebarGroupLabel>

        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenuSub>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <SidebarMenuItem key={index}>
                    <SidebarMenuSkeleton />
                  </SidebarMenuItem>
                ))
              ) : (
                <>
                  <AnimatePresence initial={false}>
                    {favoriteDiaries.map((diary) => (
                      <FavoriteItem
                        key={diary.sharedDiaryId}
                        initial={
                          reduced ? false : { opacity: 0, height: 0, x: -6 }
                        }
                        animate={{ opacity: 1, height: "auto", x: 0 }}
                        exit={
                          reduced ? undefined : { opacity: 0, height: 0, x: -6 }
                        }
                        transition={{
                          duration: reduced ? 0 : 0.18,
                          ease: "easeOut",
                        }}
                        className="overflow-clip"
                      >
                        <SidebarMenuButton asChild>
                          <Link
                            to={`${PATHS.sharedDiary.path}/${diary.sharedDiaryId}`}
                            onClick={handleNavigation}
                          >
                            <span className="truncate text-xs">
                              {diary.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </FavoriteItem>
                    ))}
                  </AnimatePresence>
                  {hasMore && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        type="button"
                        disabled={isLoadingMore}
                        className="justify-center text-muted-foreground"
                        onClick={() => void loadMore()}
                      >
                        {isLoadingMore ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <ChevronDown />
                        )}
                        <span className="text-xs">
                          {isLoadingMore ? "読み込み中..." : "さらに10件表示"}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                  {favoriteDiaries.length === 0 && (
                    <div className="flex items-center justify-center gap-1 text-center text-xs text-muted-foreground">
                      <MessageSquareDashed size={18} />
                      <p>お気に入りはありません</p>
                    </div>
                  )}
                </>
              )}
            </SidebarMenuSub>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
};
