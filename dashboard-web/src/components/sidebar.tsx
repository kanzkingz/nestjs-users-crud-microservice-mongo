"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuItem } from "@/lib/api";
import { useAuthContext } from "./auth-provider";
import { PinIcon } from "./brand-shell";
import { Icon } from "./icons";

/** Blue brand panel with exactly the menu dashboard-api returned for the user's roles. */
export function Sidebar() {
  const { state, logout } = useAuthContext();

  return (
    <aside className="relative z-10 flex w-full shrink-0 flex-col bg-brand text-white shadow-xl transition-colors md:sticky md:top-0 md:h-screen md:w-64">
      <div className="flex items-center gap-3 px-6 py-6">
        <PinIcon className="h-9" />
        <div>
          <p className="text-lg leading-tight font-bold tracking-wide uppercase">CRUD Users</p>
          <p className="text-xs tracking-wide text-white/60 uppercase">Dashboard</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-2">
        {state ? <MenuList items={state.menus} /> : <p className="px-3 py-2 text-sm text-white/70">Loading menu…</p>}
      </nav>
      <div className="p-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="logout" />
          Log Out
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
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:font-medium aria-[current=page]:text-sun aria-[current=page]:shadow-[inset_3px_0_0_var(--sun)]"
              style={{ paddingLeft: 12 + depth * 14 }}
            >
              <Icon name={item.icon ?? "home"} />
              {item.label}
            </Link>
          ) : (
            <p
              className="flex items-center gap-3 px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-white/50 uppercase"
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
