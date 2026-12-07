"use client";

import { useRouter } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, MenuItem, setToken, User } from "@/lib/api";

export interface AuthState {
  user: User;
  menus: MenuItem[];
}

interface AuthContextValue {
  /** null while the signed-in user is still loading */
  state: AuthState | null;
  error: string;
  refresh: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Raw auth context: `state` is null while loading. */
export function useAuthContext(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuthContext must be used inside <AuthProvider>");
  return value;
}

/** Signed-in user and menu. Only use inside <Protected>, which waits for them. */
export function useAuth(): AuthState & Pick<AuthContextValue, "refresh" | "logout"> {
  const { state, refresh, logout } = useAuthContext();
  if (!state) throw new Error("useAuth must be used inside <Protected>");
  return { ...state, refresh, logout };
}

/**
 * Loads the signed-in admin and their role-based menu from GET /authentication/me.
 * Always renders its children, so Next.js keeps every page segment in the render tree.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState | null>(null);
  const [error, setError] = useState("");

  const logout = useCallback(() => {
    setToken(null);
    router.replace("/login");
  }, [router]);

  const fetchMe = useCallback(
    () =>
      api<AuthState>("/authentication/me")
        .then(setState)
        .catch((err) => {
          const status = (err as { status?: number }).status;
          if (status === 401 || status === 403) logout();
          else setError(err instanceof Error ? err.message : "Could not load your account");
        }),
    [logout],
  );

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    fetchMe();
  }, [fetchMe, router]);

  return (
    <AuthContext.Provider value={{ state, error, refresh: fetchMe, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
