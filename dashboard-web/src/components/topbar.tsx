"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuItem } from "@/lib/api";
import { useAuthContext } from "./auth-provider";
import { Icon } from "./icons";
import { Avatar } from "./profile";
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

  return (
    <header className="flex flex-wrap items-center gap-2 rounded-2xl bg-card px-4 py-2 text-ink shadow-card sm:px-6">
      <nav className="flex flex-1 gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.path!}
            aria-current={pathname === tab.path ? "page" : undefined}
            className="shrink-0 rounded-lg px-3 py-3 text-sm text-muted transition hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-accent"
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
            className="grid size-10 place-items-center rounded-full bg-sun text-navy shadow-md shadow-black/10 transition hover:-translate-y-0.5 hover:bg-sun-hover"
          >
            <Icon name="plus" />
          </Link>
        )}
        <ThemeToggle />
        <span className="mx-2 hidden h-8 w-px bg-line sm:block" />
        {state && (
          <Link href="/profile" className="flex items-center gap-3 rounded-full py-1 pr-1 pl-2 hover:bg-hover">
            <span className="hidden text-sm sm:block">{state.user.name || state.user.username}</span>
            <Avatar user={state.user} className="size-10 text-sm" />
          </Link>
        )}
      </div>
    </header>
  );
}
