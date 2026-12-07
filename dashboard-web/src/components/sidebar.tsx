"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuItem } from "@/lib/api";
import { useAuthContext } from "./auth-provider";

/** Renders exactly the menu dashboard-api returned for the user's roles. */
export function Sidebar() {
  const { state, logout } = useAuthContext();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-black/10 bg-black/[0.02] md:min-h-screen md:w-60 md:border-r md:border-b-0 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="px-4 py-4">
        <p className="text-lg font-semibold">Dashboard</p>
        <p className="h-4 text-xs opacity-60">
          {state ? `${state.user.username} · ${state.user.roles.join(", ")}` : ""}
        </p>
      </div>
      <nav className="flex-1 px-2 pb-2">
        {state ? <MenuList items={state.menus} /> : <p className="px-3 py-2 text-sm opacity-50">Loading menu…</p>}
      </nav>
      <div className="p-2">
        <button
          onClick={logout}
          className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}

function MenuList({ items, depth = 0 }: { items: MenuItem[]; depth?: number }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <li key={item.key}>
          {item.path ? (
            <Link
              href={item.path}
              aria-current={pathname === item.path ? "page" : undefined}
              className="block rounded-md px-3 py-2 text-sm hover:bg-black/5 aria-[current=page]:bg-blue-600 aria-[current=page]:text-white dark:hover:bg-white/10"
              style={{ paddingLeft: 12 + depth * 16 }}
            >
              {item.label}
            </Link>
          ) : (
            <p
              className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wide uppercase opacity-60"
              style={{ paddingLeft: 12 + depth * 16 }}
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
