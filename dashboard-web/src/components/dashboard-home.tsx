"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api, Paginated, User } from "@/lib/api";

interface Stat {
  label: string;
  query: string;
  href: string;
  superAdminOnly?: boolean;
}

const STATS: Stat[] = [
  { label: "Users", query: "role=user", href: "/users" },
  { label: "Suspended users", query: "role=user&status=suspended", href: "/users" },
  { label: "Admins", query: "role=admin", href: "/admins", superAdminOnly: true },
];

export default function DashboardHome() {
  const { user } = useAuth();
  const isSuperAdmin = user.roles.includes("superAdmin");
  const stats = STATS.filter((s) => !s.superAdminOnly || isSuperAdmin);
  const [counts, setCounts] = useState<Record<string, number | string>>({});

  useEffect(() => {
    stats.forEach((stat) => {
      api<Paginated<User>>(`/users?limit=1&${stat.query}`)
        .then((res) => setCounts((c) => ({ ...c, [stat.label]: res.total })))
        .catch(() => setCounts((c) => ({ ...c, [stat.label]: "—" })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Welcome, {user.name || user.username}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-xl border border-black/10 p-4 hover:border-blue-600 dark:border-white/15"
          >
            <p className="text-sm opacity-70">{stat.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{counts[stat.label] ?? "…"}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
