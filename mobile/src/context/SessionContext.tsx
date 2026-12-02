
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';

import type { LoginResponse } from '../lib/api';

// Describe what information the session contains
type SessionContextType = {
  session: LoginResponse | null;
  signIn: (data: LoginResponse) => void;
  signOut: () => void;
};

// Create the shared session
const SessionContext = createContext<
  SessionContextType | undefined
>(undefined);

// Make the session available throughout the app
export function SessionProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [session, setSession] =
    useState<LoginResponse | null>(null);

  // Save authenticated employee information
  function signIn(data: LoginResponse) {
    setSession(data);
  }

  // Remove employee information
  function signOut() {
    setSession(null);
  }

  return (
    <SessionContext.Provider
      value={{
        session,
        signIn,
        signOut,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

// Allow other screens to access the session
export function useSession() {

  const context = useContext(SessionContext);

  if (!context) {
    throw new Error(
      'useSession must be used inside SessionProvider'
    );
  }

  return context;
}
