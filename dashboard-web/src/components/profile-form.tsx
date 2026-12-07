"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {
      name: form.get("name"),
      email: form.get("email") || undefined,
    };
    const password = form.get("password");
    if (password) body.password = password;
    try {
      await api(`/users/${user._id}`, { method: "PATCH", body: JSON.stringify(body) });
      if (password) {
        // tokens issued before a password change stop working: sign in again
        setMessage({ ok: true, text: "Saved. Your password changed, so please sign in again." });
        setTimeout(() => refresh(), 1500);
      } else {
        setMessage({ ok: true, text: "Saved." });
        refresh();
      }
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : "Save failed" });
    }
  }

  const input =
    "w-full rounded-md border border-black/15 bg-transparent px-3 py-2 dark:border-white/20";

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">My profile</h1>
      <p className="text-sm opacity-70">
        {user.username} · {user.roles.join(", ")}
      </p>
      <form onSubmit={onSubmit} className="space-y-3 text-sm">
        <label className="block space-y-1">
          <span className="font-medium">Name</span>
          <input name="name" defaultValue={user.name} className={input} />
        </label>
        <label className="block space-y-1">
          <span className="font-medium">Email</span>
          <input name="email" type="email" defaultValue={user.email} className={input} />
        </label>
        <label className="block space-y-1">
          <span className="font-medium">New password (optional)</span>
          <input name="password" type="password" autoComplete="new-password" minLength={8} className={input} />
        </label>
        {message && <p className={message.ok ? "text-green-700" : "text-red-600"}>{message.text}</p>}
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
        >
          Save
        </button>
      </form>
    </div>
  );
}
