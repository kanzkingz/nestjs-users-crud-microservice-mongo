"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Sidebar } from "@/components/sidebar";
import { menuPaths } from "@/lib/api";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
          <MenuGuard>{children}</MenuGuard>
        </main>
      </div>
    </AuthProvider>
  );
}

/** Pages outside the user's menu are blocked here too, not just hidden. */
function MenuGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { menus } = useAuth();
  if (!menuPaths(menus).includes(pathname)) {
    return (
      <div className="rounded-xl border border-black/10 p-6 dark:border-white/15">
        <h1 className="text-lg font-semibold">No access</h1>
        <p className="mt-1 text-sm opacity-70">Your role can&apos;t open this page.</p>
      </div>
    );
  }
  return children;
}
