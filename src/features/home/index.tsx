import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Views } from "./constants/views";
import { useInitialDiaryDate } from "./hooks/useInitialDiaryDate";
import { parseMonthRoute } from "./lib/monthRoute";
import { MonthSelector } from "./monthSelector/MonthSelector";
import { CurrentDateProvider } from "./provider/CurrentDateProvider";

export const HomePage = () => {
  const tabs = Views;
  const location = useLocation();
  const initialDate = useInitialDiaryDate();
  const { year, month } = useParams();

  const tabValue = tabs.find((tab) =>
    location.pathname.startsWith(tab.value + "/"),
  )?.value;
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const monthTime = initialDate.getTime();
  const previous = useRef({ monthTime, tabValue });
  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { monthTime, tabValue };
    if (reduced || !panel.current) return;
    const direction = Math.sign(monthTime - last.monthTime);
    if (!direction && last.tabValue === tabValue) return;
    const animation = panel.current.animate(
      [
        { opacity: 0, transform: `translateX(${direction * 36}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: direction ? 250 : 180, easing: "ease-out" },
    );
    return () => animation.cancel();
  }, [monthTime, tabValue, reduced]);

  const navigate = useNavigate();
  const handleClickTab = (tab: string) => {
    navigate(
      `${tab}/${initialDate.getFullYear()}/${initialDate.getMonth() + 1}`,
    );
  };

  if (!parseMonthRoute(year, month)) {
    const base = location.pathname.startsWith("/diaries")
      ? "/diaries"
      : "/calendar";
    return (
      <Navigate
        replace
        to={`${base}/${initialDate.getFullYear()}/${initialDate.getMonth() + 1}`}
      />
    );
  }

  return (
    <CurrentDateProvider key={`${year}-${month}`} initialDate={initialDate}>
      <Tabs
        value={tabValue}
        onValueChange={handleClickTab}
        className="mx-auto w-full gap-0"
      >
        <div className="sticky top-0 z-20 -mx-2 w-[calc(100%+1rem)] bg-background">
          <div className="mx-auto flex w-full justify-center">
            <MonthSelector targetDate={initialDate} />
          </div>
          <TabsList
            aria-label="日記の表示方法"
            className="mr-auto w-full max-w-xs justify-start rounded-none border-b bg-inherit p-0"
          >
            {tabs.map((tab) => {
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="relative h-full rounded-none border-0 text-muted-foreground transition-colors duration-200 data-[state=active]:bg-inherit data-[state=active]:text-foreground data-[state=active]:shadow-none"
                >
                  <code className="flex items-center gap-1 text-[16px]">
                    {tab.icon}
                    {tab.name}
                  </code>
                  {tabValue === tab.value && (
                    <motion.span
                      aria-hidden="true"
                      layoutId={reduced ? undefined : "home-tab"}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground"
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    />
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {tabs.map((tab) => (
          <TabsContent
            key={tab.value}
            value={tab.value}
            className="w-full overflow-x-clip pt-6"
          >
            <div ref={tab.value === tabValue ? panel : undefined}>
              {tab.component}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </CurrentDateProvider>
  );
};
