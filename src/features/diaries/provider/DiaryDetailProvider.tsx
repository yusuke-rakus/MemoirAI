import { type ReactNode, useRef } from "react";
import type { StoreApi } from "zustand/vanilla";

import {
  createDiaryDetailStore,
  type DiaryDetailState,
} from "../store/diaryDetailStore";
import { DiaryDetailStoreContext } from "./diaryDetailContext";

type Props = {
  initialDate: Date;
  children: ReactNode;
};

export const DiaryDetailProvider = ({ initialDate, children }: Props) => {
  const storeRef = useRef<StoreApi<DiaryDetailState> | null>(null);

  if (!storeRef.current && initialDate) {
    storeRef.current = createDiaryDetailStore(initialDate);
  }

  return (
    <DiaryDetailStoreContext.Provider value={storeRef.current}>
      {children}
    </DiaryDetailStoreContext.Provider>
  );
};
