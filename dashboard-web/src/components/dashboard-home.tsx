"use client";

import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api, Paginated, User } from "@/lib/api";
import { BarChart, Gauge, LineChart, Ring } from "./charts";
import { Icon } from "./icons";
import { Avatar } from "./topbar";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAY = 86_400_000;
/** The newest users the API returns in one page; charts are drawn from this sample. */
const SAMPLE = 100;

interface Data {
  now: number;
  total: number;
  active: number;
  suspended: number;
  plainUsers: number;
  admins: number | null;
  recent: User[];
}

const count = (query: string) =>
  api<Paginated<User>>(`/users?limit=1${query}`).then((r) => r.total);

export function DashboardHome() {
  const { user } = useAuth();
  const isSuperAdmin = user.roles.includes("superAdmin");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Paginated<User>>(`/users?limit=${SAMPLE}`),
      count("&status=active"),
      count("&status=suspended"),
      count("&role=user"),
      isSuperAdmin ? count("&role=admin") : Promise.resolve(null),
    ])
      .then(([page, active, suspended, plainUsers, admins]) =>
        setData({ now: Date.now(), total: page.total, active, suspended, plainUsers, admins, recent: page.items }),
      )
      .catch((e: Error) => setError(e.message));
  }, [isSuperAdmin]);

  if (error) return <Card title="Overview"><p className="text-danger">{error}</p></Card>;
  if (!data) return <Skeleton />;

  const { now, total, active, suspended, plainUsers, admins, recent } = data;

  // Last 12 calendar months, oldest first.
  const today = new Date(now);
  const months = Array.from({ length: 12 }, (_, i) => new Date(today.getFullYear(), today.getMonth() - 11 + i, 1));
  const monthIndex = (iso?: string) => {
    if (!iso) return -1;
    const d = new Date(iso);
    return months.findIndex((m) => m.getFullYear() === d.getFullYear() && m.getMonth() === d.getMonth());
  };
  const signups = months.map((_, i) => recent.filter((u) => monthIndex(u.createdAt) === i).length);
  const yearSignups = signups.reduce((a, b) => a + b, 0);
  // Users that existed at the end of each month = today's total − everyone who joined after it.
  const growth = months.map((_, i) => total - signups.slice(i + 1).reduce((a, b) => a + b, 0));
  const thisMonth = signups.at(-1) ?? 0;
  const labels = months.map((m) => MONTHS[m.getMonth()]!);

  const activeRate = total ? active / total : 0;
  const mood = activeRate >= 0.9 ? "Superb!" : activeRate >= 0.7 ? "Good" : "Needs attention";

  const since = (iso?: string) => (iso ? now - new Date(iso).getTime() : Infinity);
  const buckets = [
    { label: "24 hours", color: "bg-accent", n: recent.filter((u) => since(u.latestLogin) < DAY).length },
    { label: "7 days", color: "bg-brand", n: recent.filter((u) => since(u.latestLogin) >= DAY && since(u.latestLogin) < 7 * DAY).length },
    { label: "Older", color: "bg-warn", n: recent.filter((u) => since(u.latestLogin) >= 7 * DAY && u.latestLogin).length },
    { label: "Never", color: "bg-danger", n: recent.filter((u) => !u.latestLogin).length },
  ];
  const loggedIn = buckets[0]!.n + buckets[1]!.n;

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <Card title="Total users">
        <div className="flex items-baseline gap-3">
          <p className="text-5xl font-light tabular-nums">{total.toLocaleString()}</p>
        </div>
        <p className="mt-2 text-sm text-muted">
          <span className="font-semibold text-brand">+{thisMonth}</span> joined this month
        </p>
        <div className="-mx-6 mt-6 px-0">
          <LineChart values={growth} labels={labels} />
        </div>
      </Card>

      <Card title="Sign-ups" className="md:col-span-2" action={<span className="text-sm text-muted">12 months</span>}>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
          <Metric label="Total accounts" value={total.toLocaleString()} />
          <Metric label="This year" value={`+${yearSignups.toLocaleString()}`} accent />
          <div className="ml-auto flex gap-5 text-sm text-muted">
            <Legend dot="border-track">Earlier</Legend>
            <Legend dot="border-brand">Last 6 months</Legend>
          </div>
        </div>
        <div className="mt-6">
          <BarChart values={signups} labels={labels} highlightFrom={6} />
        </div>
      </Card>

      <Card title="Account health">
        <Gauge value={activeRate}>
          <span className="grid size-14 place-items-center rounded-full bg-brand text-2xl text-white shadow-lg shadow-brand/40">
            {activeRate >= 0.7 ? "☺" : "☹"}
          </span>
        </Gauge>
        <p className={`-mt-6 text-center text-2xl font-semibold ${activeRate >= 0.7 ? "text-brand" : "text-warn"}`}>{mood}</p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-5xl font-light tabular-nums">{Math.round(activeRate * 100)}</span>
          <span className="self-start pt-1 text-xl">%</span>
          <span className="text-sm leading-snug text-muted">
            of accounts are
            <br />
            active right now.
          </span>
        </div>
      </Card>

      <Card title="Latest users" className="md:col-span-2 xl:row-span-2" action={<Link href="/users" className="text-sm text-accent hover:underline">View all</Link>}>
        <ul className="relative space-y-6 before:absolute before:top-6 before:bottom-6 before:left-6 before:w-px before:bg-line">
          {recent.slice(0, 6).map((u) => (
            <li key={u._id} className="relative flex gap-4">
              <Avatar name={u.name || u.username} className="size-12 text-base ring-4 ring-card" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-medium">{u.name || u.username}</p>
                  <StatusBadge status={u.status} />
                </div>
                <p className="mt-1 text-sm text-muted">
                  @{u.username} · joined {ago(u.createdAt, now)} as{" "}
                  <span className="text-accent">{u.roles.join(", ")}</span>
                </p>
                <p className="mt-1 truncate text-sm text-fg/70">
                  {u.email ?? "No email"} · last login {u.latestLogin ? ago(u.latestLogin, now) : "never"}
                </p>
              </div>
            </li>
          ))}
          {recent.length === 0 && <p className="text-sm text-muted">No users yet.</p>}
        </ul>
      </Card>

      <Card title="Status">
        <Ring value={total ? active / total : 0}>
          <div>
            <p className="text-4xl font-light tabular-nums">{total.toLocaleString()}</p>
            <p className="text-sm text-muted">Accounts</p>
          </div>
        </Ring>
        <div className="mt-6 flex justify-between text-sm">
          <Legend dot="border-accent">Active: <b className="font-semibold">{compact(active)}</b></Legend>
          <Legend dot="border-track">Suspended: <b className="font-semibold">{compact(suspended)}</b></Legend>
        </div>
      </Card>

      <Card title="Roles">
        {admins === null ? (
          <Ring value={1} color="var(--brand)">
            <div>
              <p className="text-4xl font-light tabular-nums">{compact(plainUsers)}</p>
              <p className="text-sm text-muted">Members</p>
            </div>
          </Ring>
        ) : (
          <Ring value={plainUsers + admins ? plainUsers / (plainUsers + admins) : 0} color="var(--brand)">
            <div>
              <p className="text-4xl font-light tabular-nums">{compact(plainUsers + admins)}</p>
              <p className="text-sm text-muted">People</p>
            </div>
          </Ring>
        )}
        <div className="mt-6 flex justify-between text-sm">
          <Legend dot="border-brand">Users: <b className="font-semibold">{compact(plainUsers)}</b></Legend>
          {admins !== null && <Legend dot="border-track">Admins: <b className="font-semibold">{compact(admins)}</b></Legend>}
        </div>
      </Card>

      <Card title="Last login">
        <p className="text-sm text-muted">Signed in this week</p>
        <p className="mt-1 text-5xl font-light tabular-nums">{loggedIn.toLocaleString()}</p>
        <div className="mt-5 flex h-2 gap-1 overflow-hidden rounded-full">
          {buckets.map((b) => (
            <div key={b.label} className={`${b.color} rounded-full`} style={{ flexGrow: b.n || 0.0001 }} />
          ))}
        </div>
        <ul className="mt-5 space-y-2 text-sm">
          {buckets.map((b) => (
            <li key={b.label} className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${b.color}`} />
              <span className="flex-1">{b.label}</span>
              <span className="w-10 text-right tabular-nums">{b.n}</span>
              <span className="w-12 text-right text-muted tabular-nums">
                {recent.length ? Math.round((b.n / recent.length) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Quick links">
        <ul className="divide-y divide-line">
          {[
            { href: "/users", label: "Manage users", n: plainUsers },
            ...(admins !== null ? [{ href: "/admins", label: "Manage admins", n: admins }] : []),
            { href: "/profile", label: "My profile", n: null },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group flex items-center gap-3 py-4">
                <span className="flex-1 text-accent group-hover:underline">{l.label}</span>
                {l.n !== null && <span className="text-lg tabular-nums">{l.n.toLocaleString()}</span>}
                <span className="grid size-6 place-items-center rounded-full bg-accent/10 text-accent">
                  <Icon name="arrow" className="size-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Card({ title, action, className = "", children }: { title: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`rounded-2xl bg-card p-6 shadow-card transition-shadow hover:shadow-lg ${className}`}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-medium">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <p className={`text-sm ${accent ? "text-brand" : "text-muted"}`}>{label}</p>
      <p className={`mt-1 text-4xl font-light tabular-nums ${accent ? "text-brand" : ""}`}>{value}</p>
    </div>
  );
}

function Legend({ dot, children }: { dot: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-muted">
      <span className={`size-2.5 rounded-full border-2 ${dot}`} />
      <span>{children}</span>
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const ok = status === "active";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${ok ? "bg-brand/15 text-brand" : "bg-danger/15 text-danger"}`}>
      {status}
    </span>
  );
}

function Skeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 1, 2, 1, 1].map((span, i) => (
        <div key={i} className={`h-72 animate-pulse rounded-2xl bg-card shadow-card ${span === 2 ? "md:col-span-2" : ""}`} />
      ))}
    </div>
  );
}

function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);
}

function ago(iso: string | undefined, now: number) {
  if (!iso) return "—";
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  const units: [number, string][] = [[31_536_000, "year"], [2_592_000, "month"], [86_400, "day"], [3600, "hour"], [60, "minute"]];
  for (const [secs, name] of units) {
    const n = Math.floor(s / secs);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}
