"use client";

import { useEffect, useSyncExternalStore } from "react";

/** Theme preference, saved in localStorage and shared across tabs (same scheme as user-web). */
export type Theme = "light" | "dark" | "system";

const KEY = "dashboard-web.theme";
const DEFAULT: Theme = "system";

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function read(): Theme {
  try {
    return (localStorage.getItem(KEY) as Theme) ?? DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function useTheme(): [Theme, (v: Theme) => void] {
  const value = useSyncExternalStore(subscribe, read, () => DEFAULT);
  const set = (v: Theme) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    listeners.forEach((l) => l());
  };
  return [value, set];
}

/** Keeps <html class="dark"> in sync with the theme preference (and the OS when it's "system"). */
export function useApplyTheme(theme: Theme) {
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && media.matches));
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
}
