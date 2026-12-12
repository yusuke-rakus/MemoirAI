import { createContext, useContext } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";

import type { CurrentDateState } from "../store/currentDateStore";

export const CurrentDateStoreContext =
  createContext<StoreApi<CurrentDateState> | null>(null);

export const useCurrentDateStore = (): CurrentDateState => {
  const store = useContext(CurrentDateStoreContext);
  if (!store) {
    throw new Error(
      "useCurrentDateStore must be used within CurrentDateProvider",
    );
  }

  return useStore(store);
};
