"use client";

import { Theme, useApplyTheme, useTheme } from "@/lib/prefs";
import { Icon } from "./icons";

const NEXT: Record<Theme, Theme> = { light: "dark", dark: "system", system: "light" };
const ICON: Record<Theme, string> = { light: "sun", dark: "moon", system: "monitor" };

/** Cycles light → dark → system. The same setting is on the profile page's Settings card. */
export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  useApplyTheme(theme);

  return (
    <button
      onClick={() => setTheme(NEXT[theme])}
      aria-label={`Theme: ${theme}. Switch to ${NEXT[theme]}`}
      title={`Theme: ${theme}`}
      className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"
    >
      <Icon name={ICON[theme]} className="size-5" />
    </button>
  );
}
