import { type ReactNode, useState } from "react";

import {
  defaultLocalUser,
  type LocalUser,
  LocalUserContext,
} from "./LocalUserContext";

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [localUser, setLocalUser] = useState<LocalUser>(defaultLocalUser);

  return (
    <LocalUserContext.Provider value={{ localUser, setLocalUser }}>
      {children}
    </LocalUserContext.Provider>
  );
};
