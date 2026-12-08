"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { menuPaths } from "@/lib/api";
import { useAuthContext } from "./auth-provider";

/**
 * Page-level guard: waits for the signed-in user, then blocks pages
 * that aren't in their role's menu. Lives inside each page (not the layout)
 * so the layout always renders its children.
 */
export function Protected({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, error } = useAuthContext();

  if (error) return <p className="text-danger">{error}</p>;
  if (!state) return <p className="text-muted">Loading…</p>;
  if (!menuPaths(state.menus).includes(pathname)) {
    return (
      <div className="rounded-2xl bg-card p-6 shadow-card">
        <h1 className="text-lg font-semibold">No access</h1>
        <p className="mt-1 text-sm text-muted">Your role can&apos;t open this page.</p>
      </div>
    );
  }
  return children;
}
