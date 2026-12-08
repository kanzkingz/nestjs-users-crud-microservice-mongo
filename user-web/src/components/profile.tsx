"use client";

import { ChangeEvent, FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { api, User } from "@/lib/api";
import { Lang, Notify, Text, Theme } from "@/lib/prefs";
import { primaryButton } from "./brand-shell";

const card = "rounded-2xl bg-card text-ink shadow-xl shadow-black/20";

/* ---------------- menu card ---------------- */

export function MenuCard({
  user,
  t,
  active,
  notify,
  onNotify,
  onProfile,
  onSettings,
  onLogout,
}: {
  user: User;
  t: Text;
  active: "profile" | "settings" | null;
  notify: Notify;
  onNotify: (v: Notify) => void;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <section className={`${card} p-6`}>
      <div className="flex items-center gap-5 border-b border-line pb-6">
        <Avatar user={user} className="size-20 text-2xl" />
        <div className="min-w-0">
          <p className="truncate">{user.name || user.username}</p>
          <p className="truncate text-sm text-muted">{user.email || `@${user.username}`}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-1">
        <MenuRow icon={<UserIcon />} label={t.myProfile} active={active === "profile"} onClick={onProfile} chevron />
        <MenuRow icon={<GearIcon />} label={t.settings} active={active === "settings"} onClick={onSettings} chevron />
        <li className="relative" ref={ref}>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
            className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left transition hover:bg-hover"
          >
            <BellIcon muted={notify === "mute"} />
            <span className="flex-1">{t.notification}</span>
            <span className="text-sm text-muted">{notify === "allow" ? t.allow : t.mute}</span>
          </button>
          {open && (
            <ul role="menu" className={`${card} absolute top-full right-0 z-10 w-28 py-2 shadow-2xl`}>
              {(["allow", "mute"] as const).map((v) => (
                <li key={v}>
                  <button
                    role="menuitemradio"
                    aria-checked={notify === v}
                    onClick={() => {
                      onNotify(v);
                      setOpen(false);
                    }}
                    className="w-full px-5 py-2 text-left hover:bg-hover aria-checked:font-semibold aria-checked:text-brand dark:aria-checked:text-sun"
                  >
                    {v === "allow" ? t.allow : t.mute}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </li>
        <MenuRow icon={<LogoutIcon />} label={t.logout} onClick={onLogout} />
      </ul>
    </section>
  );
}

function MenuRow({ icon, label, active, chevron, onClick }: { icon: ReactNode; label: string; active?: boolean; chevron?: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        onClick={onClick}
        aria-current={active || undefined}
        className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left transition hover:bg-hover aria-[current]:bg-hover aria-[current]:shadow-[inset_3px_0_0_var(--sun)]"
      >
        {icon}
        <span className="flex-1">{label}</span>
        {chevron && <Chevron className="size-5 -rotate-90 text-muted" />}
      </button>
    </li>
  );
}

/* ---------------- settings card ---------------- */

export function SettingsCard({
  t,
  theme,
  lang,
  onTheme,
  onLang,
  onClose,
}: {
  t: Text;
  theme: Theme;
  lang: Lang;
  onTheme: (v: Theme) => void;
  onLang: (v: Lang) => void;
  onClose: () => void;
}) {
  return (
    <section className={`${card} p-6`}>
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h2 className="text-xl font-medium">{t.settings}</h2>
        <CloseButton label={t.close} onClick={onClose} />
      </div>
      <div className="mt-3 space-y-1">
        <SelectRow
          label={t.theme}
          value={theme}
          onChange={(v) => onTheme(v as Theme)}
          options={[
            ["light", t.light],
            ["dark", t.dark],
            ["system", t.system],
          ]}
        />
        <SelectRow
          label={t.language}
          value={lang}
          onChange={(v) => onLang(v as Lang)}
          options={[
            ["en", "Eng"],
            ["th", "ไทย"],
          ]}
        />
      </div>
    </section>
  );
}

function SelectRow({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2">
      <span>{label}</span>
      <span className="relative flex items-center">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="cursor-pointer appearance-none bg-transparent py-1 pr-8 pl-2 text-right text-sm text-muted outline-none focus-visible:ring-2 focus-visible:ring-sun"
        >
          {options.map(([v, l]) => (
            <option key={v} value={v} className="text-black">
              {l}
            </option>
          ))}
        </select>
        <Chevron className="pointer-events-none absolute right-0 size-5 text-muted" />
      </span>
    </label>
  );
}

/* ---------------- profile card ---------------- */

type Fields = Pick<User, "name" | "email" | "mobile" | "location" | "avatar">;
const FIELD_KEYS = ["name", "email", "mobile", "location", "avatar"] as const;

/** Edits the signed-in user; after a save the new `user` prop becomes the baseline, so nothing shows as changed. */
export function ProfileCard({ user, t, onSaved, onClose }: { user: User; t: Text; onSaved: (u: User) => void; onClose: () => void }) {
  const initial: Fields = Object.fromEntries(FIELD_KEYS.map((k) => [k, user[k] ?? ""]));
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
      setError(t.photoTooBig);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!changed.length) return;
    setStatus("saving");
    setError("");
    try {
      const body = Object.fromEntries(changed.map((k) => [k, (form[k] ?? "").trim()]));
      const updated = await api<User>("/authentication/me", { method: "PATCH", body: JSON.stringify(body) });
      setStatus("saved");
      onSaved(updated);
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
            aria-label={t.changePhoto}
            title={t.changePhoto}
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
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, avatar: "" }))}
              className="mt-1 text-xs text-muted hover:text-red-500"
            >
              {t.removePhoto}
            </button>
          )}
        </div>
        <CloseButton label={t.close} onClick={onClose} />
      </div>

      <div className="divide-y divide-line">
        <Row label={t.name}>
          <input value={form.name} onChange={set("name")} placeholder={t.namePh} maxLength={100} autoComplete="name" className={inputCls} />
        </Row>
        <Row label={t.email}>
          <input type="email" value={form.email} onChange={set("email")} placeholder={t.emailPh} autoComplete="email" className={inputCls} />
        </Row>
        <Row label={t.mobile}>
          <input
            type="tel"
            value={form.mobile}
            onChange={set("mobile")}
            placeholder={t.mobilePh}
            pattern="\+?[0-9 ()\-]{6,20}"
            autoComplete="tel"
            className={inputCls}
          />
        </Row>
        <Row label={t.location}>
          <input value={form.location} onChange={set("location")} placeholder={t.locationPh} maxLength={100} autoComplete="country-name" className={inputCls} />
        </Row>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="mt-8 flex items-center gap-4">
        <button
          type="submit"
          disabled={!changed.length || status === "saving"}
          className={primaryButton}
        >
          {status === "saving" ? t.saving : t.save}
        </button>
        {status === "saved" && !changed.length && <span className="text-sm text-emerald-600 dark:text-emerald-400">✓ {t.saved}</span>}
        {user.createdAt && (
          <span className="ml-auto text-xs text-muted">
            {t.memberSince} {new Date(user.createdAt).toLocaleDateString()}
          </span>
        )}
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

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid size-9 place-items-center rounded-full transition hover:bg-hover">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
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

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" {...stroke}>
      <circle cx="12" cy="7.5" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1z" />
    </svg>
  );
}
function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" {...stroke}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1" />
    </svg>
  );
}
function BellIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-7" {...stroke}>
      <path d="M18 9.5a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15.5 18 9.5M10 20.5a2.2 2.2 0 0 0 4 0" />
      {muted && <path d="M3 3l18 18" />}
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" {...stroke}>
      <path d="M14.5 6.5A7.5 7.5 0 1 0 14.5 17.5M10 12h11M18 9l3 3-3 3" />
    </svg>
  );
}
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
