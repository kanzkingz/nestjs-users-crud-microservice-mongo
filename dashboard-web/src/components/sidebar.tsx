"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuItem } from "@/lib/api";
import { useAuthContext } from "./auth-provider";
import { Icon } from "./icons";

/** Renders exactly the menu dashboard-api returned for the user's roles. */
export function Sidebar() {
  const { state, logout } = useAuthContext();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-card md:sticky md:top-0 md:h-screen md:w-60 md:border-r md:border-b-0">
      <div className="flex items-center gap-2 px-6 py-6">
        <span className="grid size-9 place-items-center rounded-xl bg-brand/15 text-brand">
          <Icon name="logo" className="size-5" />
        </span>
        <p className="text-lg font-semibold tracking-tight">Dashboard</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-2">
        {state ? <MenuList items={state.menus} /> : <p className="px-3 py-2 text-sm text-muted">Loading menu…</p>}
      </nav>
      <div className="p-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-muted transition hover:bg-track hover:text-fg"
        >
          <Icon name="logout" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

function MenuList({ items, depth = 0 }: { items: MenuItem[]; depth?: number }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.key}>
          {item.path ? (
            <Link
              href={item.path}
              aria-current={pathname === item.path ? "page" : undefined}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-track hover:text-fg aria-[current=page]:bg-accent/10 aria-[current=page]:font-medium aria-[current=page]:text-accent"
              style={{ paddingLeft: 12 + depth * 14 }}
            >
              <Icon name={item.icon ?? "home"} />
              {item.label}
            </Link>
          ) : (
            <p
              className="flex items-center gap-3 px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-muted uppercase"
              style={{ paddingLeft: 12 + depth * 14 }}
            >
              {item.label}
            </p>
          )}
          {item.children?.length ? <MenuList items={item.children} depth={depth + 1} /> : null}
        </li>
      ))}
    </ul>
  );
}
