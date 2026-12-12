import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "../types/api";

const STORAGE_KEY = "outthere.session";

interface AuthSession {
  token: string;
  user: User;
}

interface AuthContextValue {
  token: string | null;
  user: User | null;
  signIn: (session: AuthSession) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || !("token" in value) || !("user" in value)) return null;
    const session = value as AuthSession;
    if (typeof session.token !== "string" || !session.user?.id || !session.user.role) return null;
    return session;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readSession);

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  useEffect(() => {
    window.addEventListener("outthere:unauthorized", signOut);
    return () => window.removeEventListener("outthere:unauthorized", signOut);
  }, [signOut]);

  const value = useMemo<AuthContextValue>(() => ({
    token: session?.token ?? null,
    user: session?.user ?? null,
    signIn: (nextSession) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
    },
    signOut,
  }), [session, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
