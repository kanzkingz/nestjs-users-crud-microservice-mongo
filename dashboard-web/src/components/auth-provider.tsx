"use client";

import { useRouter } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, MenuItem, setToken, User } from "@/lib/api";

interface AuthContextValue {
  user: User;
  menus: MenuItem[];
  refresh: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}

/** Loads the signed-in admin and their role-based menu from GET /authentication/me. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<{ user: User; menus: MenuItem[] } | null>(null);
  const [error, setError] = useState("");

  const logout = useCallback(() => {
    setToken(null);
    router.replace("/login");
  }, [router]);

  const fetchMe = useCallback(
    () =>
      api<{ user: User; menus: MenuItem[] }>("/authentication/me")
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

  const refresh = fetchMe;

  if (error) return <p className="m-auto p-6 text-red-600">{error}</p>;
  if (!state) return <p className="m-auto p-6 opacity-70">Loading…</p>;

  return (
    <AuthContext.Provider value={{ ...state, refresh, logout }}>{children}</AuthContext.Provider>
  );
}
