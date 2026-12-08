"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./icons";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDarkNow = () => document.documentElement.classList.contains("dark");

/** Light/dark switch. The <html class="dark"> flag is the source of truth; the choice is saved to localStorage. */
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDarkNow, () => false);

  function toggle() {
    const next = !isDarkNow();
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-track hover:text-fg"
    >
      <Icon name={dark ? "sun" : "moon"} className="size-5" />
    </button>
  );
}
