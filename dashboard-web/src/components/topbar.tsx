"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuItem } from "@/lib/api";
import { useAuthContext } from "./auth-provider";
import { Icon } from "./icons";
import { ThemeToggle } from "./theme-toggle";

function flatten(items: MenuItem[]): MenuItem[] {
  return items.flatMap((m) => [...(m.path ? [m] : []), ...flatten(m.children ?? [])]);
}

/** Top card: page tabs from the role menu, quick add, theme switch and the signed-in user. */
export function Topbar() {
  const pathname = usePathname();
  const { state } = useAuthContext();
  const tabs = state ? flatten(state.menus) : [];
  const canAdd = tabs.some((t) => t.path === "/users");
  const name = state ? state.user.name || state.user.username : "";

  return (
    <header className="flex flex-wrap items-center gap-2 rounded-2xl bg-card px-4 py-2 shadow-card sm:px-6">
      <nav className="flex flex-1 gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.path!}
            aria-current={pathname === tab.path ? "page" : undefined}
            className="shrink-0 rounded-lg px-3 py-3 text-sm text-fg/80 transition hover:text-fg aria-[current=page]:text-accent"
          >
            {tab.path === "/" ? "Overview" : tab.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        {canAdd && (
          <Link
            href="/users"
            aria-label="Add user"
            title="Add user"
            className="grid size-10 place-items-center rounded-full bg-accent text-white shadow-md shadow-accent/30 transition hover:brightness-110"
          >
            <Icon name="plus" />
          </Link>
        )}
        <ThemeToggle />
        <span className="mx-2 hidden h-8 w-px bg-line sm:block" />
        <Link href="/profile" className="flex items-center gap-3 rounded-full py-1 pr-1 pl-2 hover:bg-track">
          <span className="hidden text-sm sm:block">{name}</span>
          <Avatar name={name} />
        </Link>
      </div>
    </header>
  );
}

const AVATAR_COLORS = ["bg-accent", "bg-brand", "bg-warn", "bg-danger", "bg-violet-500", "bg-teal-500"];

export function Avatar({ name, className = "size-10 text-sm" }: { name: string; className?: string }) {
  const initials = name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  const color = AVATAR_COLORS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${color} ${className}`}>
      {initials || "?"}
    </span>
  );
}
