import { type ReactNode, useEffect, useRef } from "react";
import type { StoreApi } from "zustand/vanilla";

import {
  createCurrentDateStore,
  type CurrentDateState,
} from "../store/currentDateStore";
import { CurrentDateStoreContext } from "./currentDateContext";

type Props = {
  initialDate: Date;
  children: ReactNode;
};

export const CurrentDateProvider = ({ initialDate, children }: Props) => {
  const storeRef = useRef<StoreApi<CurrentDateState> | null>(null);

  if (!storeRef.current && initialDate) {
    storeRef.current = createCurrentDateStore(initialDate);
  }

  useEffect(() => {
    storeRef.current?.getState().setDate(initialDate);
  }, [initialDate]);

  return (
    <CurrentDateStoreContext.Provider value={storeRef.current}>
      {children}
    </CurrentDateStoreContext.Provider>
  );
};
