"use client";

import { ChangeEvent, FormEvent, ReactNode, useRef, useState } from "react";
import { api, User } from "@/lib/api";
import { Theme, useTheme } from "@/lib/prefs";
import { primaryButton } from "./brand-shell";

/* Same cards as user-web's profile page, in English, plus a password row for admins. */

const card = "rounded-2xl bg-card text-ink shadow-card";

/* ---------------- summary card ---------------- */

export function SummaryCard({ user }: { user: User }) {
  return (
    <section className={`${card} p-6`}>
      <div className="flex items-center gap-5">
        <Avatar user={user} className="size-20 text-2xl" />
        <div className="min-w-0">
          <p className="truncate">{user.name || user.username}</p>
          <p className="truncate text-sm text-muted">{user.email || `@${user.username}`}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {user.roles.map((r) => (
              <span key={r} className="rounded-full bg-sun px-2.5 py-0.5 text-xs font-semibold text-navy">
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- settings card ---------------- */

export function SettingsCard() {
  const [theme, setTheme] = useTheme();
  return (
    <section className={`${card} p-6`}>
      <div className="border-b border-line pb-4">
        <h2 className="text-xl font-medium">Settings</h2>
      </div>
      <label className="mt-3 flex items-center justify-between gap-4 py-2">
        <span>Theme</span>
        <span className="relative flex items-center">
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
            className="cursor-pointer appearance-none bg-transparent py-1 pr-8 pl-2 text-right text-sm text-muted outline-none focus-visible:ring-2 focus-visible:ring-sun"
          >
            <option value="light" className="text-black">Light</option>
            <option value="dark" className="text-black">Dark</option>
            <option value="system" className="text-black">System</option>
          </select>
          <Chevron className="pointer-events-none absolute right-0 size-5 text-muted" />
        </span>
      </label>
    </section>
  );
}

/* ---------------- profile card ---------------- */

type Fields = Pick<User, "name" | "email" | "mobile" | "location" | "avatar"> & { password?: string };
const FIELD_KEYS = ["name", "email", "mobile", "location", "avatar", "password"] as const;

/**
 * Edits the signed-in admin via PATCH /authentication/me.
 * After a save the new `user` prop becomes the baseline, so nothing shows as changed.
 */
export function ProfileCard({ user, onSaved, onPasswordChanged }: { user: User; onSaved: () => void; onPasswordChanged: () => void }) {
  const initial: Fields = Object.fromEntries(FIELD_KEYS.map((k) => [k, k === "password" ? "" : (user[k] ?? "")]));
  const [form, setForm] = useState<Fields>(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const changed = FIELD_KEYS.filter((k) => (form[k] ?? "") !== (initial[k] ?? ""));

  const set = (k: keyof Fields) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setStatus("idle");
  };

  async function pickPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const avatar = await resizeImage(file, 160);
      setForm((f) => ({ ...f, avatar }));
      setError("");
      setStatus("idle");
    } catch {
      setError("That image couldn't be read. Try a PNG or JPEG.");
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!changed.length) return;
    setStatus("saving");
    setError("");
    try {
      const body = Object.fromEntries(changed.map((k) => [k, k === "password" ? form.password : (form[k] ?? "").trim()]));
      await api<User>("/authentication/me", { method: "PATCH", body: JSON.stringify(body) });
      setStatus("saved");
      // tokens issued before a password change stop working: sign in again
      if (body.password) setTimeout(onPasswordChanged, 1500);
      else onSaved();
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const preview = { ...user, ...form };

  return (
    <form onSubmit={onSubmit} className={`${card} p-6 sm:p-10`}>
      <div className="flex items-start gap-5 border-b border-line pb-6">
        <div className="relative shrink-0">
          <Avatar user={preview} className="size-24 text-3xl" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Change photo"
            title="Change photo"
            className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full bg-sun text-navy shadow-md ring-2 ring-card transition hover:scale-110"
          >
            <PencilIcon />
          </button>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pickPhoto} />
        </div>
        <div className="min-w-0 flex-1 pt-4">
          <p className="truncate text-xl">{preview.name || user.username}</p>
          <p className="truncate text-muted">{preview.email || `@${user.username}`}</p>
          {form.avatar && (
            <button type="button" onClick={() => setForm((f) => ({ ...f, avatar: "" }))} className="mt-1 text-xs text-muted hover:text-red-500">
              Remove photo
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-line">
        <Row label="Name">
          <input value={form.name} onChange={set("name")} placeholder="your name" maxLength={100} autoComplete="name" className={inputCls} />
        </Row>
        <Row label="Email account">
          <input type="email" value={form.email} onChange={set("email")} placeholder="Add email" autoComplete="email" className={inputCls} />
        </Row>
        <Row label="Mobile number">
          <input type="tel" value={form.mobile} onChange={set("mobile")} placeholder="Add number" pattern="\+?[0-9 ()\-]{6,20}" autoComplete="tel" className={inputCls} />
        </Row>
        <Row label="Location">
          <input value={form.location} onChange={set("location")} placeholder="Add location" maxLength={100} autoComplete="country-name" className={inputCls} />
        </Row>
        <Row label="New password">
          <input type="password" value={form.password} onChange={set("password")} placeholder="Leave blank to keep" minLength={8} maxLength={64} autoComplete="new-password" className={inputCls} />
        </Row>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="mt-8 flex items-center gap-4">
        <button type="submit" disabled={!changed.length || status === "saving"} className={primaryButton}>
          {status === "saving" ? "Saving…" : "Save Change"}
        </button>
        {status === "saved" && (
          <span className="text-sm text-emerald-600 dark:text-emerald-400">
            ✓ {form.password ? "Saved. Your password changed, so please sign in again." : "Saved"}
          </span>
        )}
        {user.createdAt && <span className="ml-auto text-xs text-muted">Member since {new Date(user.createdAt).toLocaleDateString()}</span>}
      </div>
    </form>
  );
}

const inputCls =
  "w-full min-w-0 rounded-md bg-transparent px-2 py-1 text-right text-muted outline-none placeholder:text-muted/80 focus:bg-hover focus:text-ink focus:ring-2 focus:ring-sun invalid:text-red-500";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex items-center gap-6 py-7">
      <span className="shrink-0 text-lg">{label}</span>
      <span className="flex-1">{children}</span>
    </label>
  );
}

/* ---------------- shared bits ---------------- */

/** Uploaded photo, or yellow initials, same as user-web. */
export function Avatar({ user, className }: { user: Pick<User, "username" | "name" | "avatar">; className: string }) {
  const label = user.name || user.username;
  if (user.avatar) {
    // eslint-disable-next-line @next/next/no-img-element -- data URL, nothing for next/image to optimize
    return <img src={user.avatar} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />;
  }
  const initials = label.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-sun to-sun-hover font-semibold text-navy ${className}`}>
      {initials || "?"}
    </span>
  );
}

/** Center-crops and scales an image file to a square JPEG data URL. */
function resizeImage(file: File, size: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" {...stroke}>
      <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
    </svg>
  );
}
function Chevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
