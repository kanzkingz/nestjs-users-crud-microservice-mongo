"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, getToken, setToken, User } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api<User>("/authentication/me")
      .then(setUser)
      .catch((err) => {
        if (err.status === 401 || err.status === 403) {
          setToken(null);
          router.replace("/login");
        } else {
          setError(err.message);
        }
      });
  }, [router]);

  function logout() {
    setToken(null);
    router.replace("/login");
  }

  if (error) {
    return <p className="m-auto p-6 text-red-600">Could not load your profile: {error}</p>;
  }
  if (!user) {
    return <p className="m-auto p-6 opacity-70">Loading…</p>;
  }

  const rows: [string, string][] = [
    ["Username", user.username],
    ["Name", user.name || "—"],
    ["Email", user.email || "—"],
    ["Status", user.status],
    ["Member since", user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"],
    ["Last sign-in", user.latestLogin ? new Date(user.latestLogin).toLocaleString() : "—"],
  ];

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Hello, {user.name || user.username}</h1>
        <button
          onClick={logout}
          className="rounded-md border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Sign out
        </button>
      </div>
      <dl className="divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/15">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt className="opacity-70">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
