import { createContext, useContext } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";

import type { DiaryDetailState } from "../store/diaryDetailStore";

export const DiaryDetailStoreContext =
  createContext<StoreApi<DiaryDetailState> | null>(null);

export const useDiaryDetailStore = (): DiaryDetailState => {
  const store = useContext(DiaryDetailStoreContext);
  if (!store) {
    throw new Error(
      "useDiaryDetailStore must be used within DiaryDetailProvider",
    );
  }

  return useStore(store);
};
