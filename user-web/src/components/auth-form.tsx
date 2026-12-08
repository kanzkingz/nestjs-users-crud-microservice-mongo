"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, ReactNode, useState } from "react";
import { api, AuthResult, setToken } from "@/lib/api";
import { BrandMark, BrandShell, LockIcon, primaryButton } from "./brand-shell";

type Mode = "login" | "register";

const copy = {
  login: {
    title: "User login",
    submit: "Login",
    switchText: "No account yet?",
    switchLink: "Create one",
    switchHref: "/register",
  },
  register: {
    title: "Create account",
    submit: "Sign up",
    switchText: "Already have an account?",
    switchLink: "Login",
    switchHref: "/login",
  },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const text = copy[mode];

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const { remember, ...form } = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    // drop empty optional fields so validation doesn't reject them
    const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ""));
    try {
      const result = await api<AuthResult>(`/authentication/${mode}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setToken(result.accessToken, mode === "register" || remember === "on");
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <BrandShell className="grid md:min-h-[560px] md:grid-cols-2">
      {/* brand side */}
      <div className="relative flex flex-col items-center justify-center gap-6 px-8 pt-12 pb-4 md:py-12">
        <BrandMark />
        <p className="hidden max-w-xs text-center text-sm text-white/70 md:block">NestJS microservices · Next.js · MongoDB</p>
      </div>

      <span aria-hidden className="absolute top-1/2 left-1/2 hidden h-3/5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 md:block" />

      {/* form side */}
      <form onSubmit={onSubmit} className="relative flex flex-col items-center justify-center px-8 py-12">
        <div className="w-full max-w-xs space-y-4">
          <div className="flex flex-col items-center gap-3 pb-2">
            <LockIcon className="h-16 text-sun" />
            <h1 className="text-2xl font-bold tracking-wide uppercase">{text.title}</h1>
          </div>

          <Field name="username" placeholder="username" autoComplete="username" required icon={<UserGlyph />} />
          <Field
            name="password"
            type="password"
            placeholder="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "register" ? 8 : undefined}
            required
            icon={<LockIcon className="h-5" />}
          />
          {mode === "register" && (
            <>
              <Field name="name" placeholder="name (optional)" autoComplete="name" icon={<UserGlyph />} />
              <Field name="email" type="email" placeholder="email address (optional)" autoComplete="email" icon={<MailGlyph />} />
            </>
          )}

          {mode === "login" && (
            <label className="flex cursor-pointer items-center gap-3 text-white/90">
              <input type="checkbox" name="remember" defaultChecked className="size-4 accent-sun" />
              Remember me
            </label>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-red-500/20 px-4 py-2 text-sm text-red-100 ring-1 ring-red-300/40">
              {error}
            </p>
          )}

          <div className="flex justify-center pt-1">
            <button type="submit" disabled={loading} className={`min-w-44 text-xl ${primaryButton}`}>
              {loading ? "Please wait…" : text.submit}
            </button>
          </div>

          <p className="pt-2 text-center text-sm text-white/80">
            {text.switchText}{" "}
            <Link href={text.switchHref} className="font-semibold text-sun hover:underline">
              {text.switchLink}
            </Link>
          </p>
        </div>
      </form>
    </BrandShell>
  );
}

function Field({ icon, ...props }: { icon: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-3 rounded-xl bg-card px-5 py-3 text-ink shadow-md ring-sun transition focus-within:ring-4">
      <input
        {...props}
        aria-label={props.placeholder}
        className="min-w-0 flex-1 bg-transparent text-center text-lg outline-none placeholder:text-muted"
      />
      <span className="shrink-0">{icon}</span>
    </label>
  );
}

function UserGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <circle cx="12" cy="7.5" r="4.5" />
      <path d="M3 21a9 9 0 0 1 18 0z" />
    </svg>
  );
}

function MailGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <rect x="2.5" y="5" width="19" height="14" />
      <path d="m2.5 5 9.5 8 9.5-8M2.5 19l7-6.5M21.5 19l-7-6.5" />
    </svg>
  );
}
