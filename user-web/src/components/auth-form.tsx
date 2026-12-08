"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, ReactNode, useState } from "react";
import { api, AuthResult, setToken } from "@/lib/api";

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
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#fffdf7] px-4 py-12 dark:bg-[#11142a]">
      {/* cream backdrop wedges */}
      <div aria-hidden className="absolute inset-0 bg-[#fdf3d6] [clip-path:polygon(0_25%,30%_40%,30%_100%,0_100%)] dark:bg-[#191d3a]" />
      <div aria-hidden className="absolute inset-0 bg-[#fdf3d6] [clip-path:polygon(70%_60%,100%_72%,100%_100%,70%_100%)] dark:bg-[#191d3a]" />

      <div className="relative w-full max-w-5xl">
        {/* curled shadow under the card */}
        <div aria-hidden className="absolute inset-x-[5%] -bottom-6 h-16 bg-[#cdc7a8] [clip-path:polygon(0_0,100%_0,100%_100%,50%_40%,0_100%)] dark:bg-black/40" />

        <section className="relative grid overflow-hidden bg-[#36459a] text-white shadow-2xl md:min-h-[560px] md:grid-cols-2 dark:bg-[#27326f]">
          <LightRays />

          {/* brand side */}
          <div className="relative flex flex-col items-center justify-center gap-6 px-8 pt-12 pb-4 md:py-12">
            <p className="text-2xl font-bold tracking-wide uppercase md:text-3xl">CRUD Users</p>
            <PinIcon />
            <p className="hidden max-w-xs text-center text-sm text-white/70 md:block">
              NestJS microservices · Next.js · MongoDB
            </p>
          </div>

          <span aria-hidden className="absolute top-1/2 left-1/2 hidden h-3/5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 md:block" />

          {/* form side */}
          <form onSubmit={onSubmit} className="relative flex flex-col items-center justify-center px-8 py-12">
            <div className="w-full max-w-xs space-y-4">
              <div className="flex flex-col items-center gap-3 pb-2">
                <LockIcon className="h-16 text-[#fde695]" />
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
                icon={<LockIcon className="h-5 text-[#1c2452]" />}
              />
              {mode === "register" && (
                <>
                  <Field name="name" placeholder="name (optional)" autoComplete="name" icon={<UserGlyph />} />
                  <Field name="email" type="email" placeholder="email address (optional)" autoComplete="email" icon={<MailGlyph />} />
                </>
              )}

              {mode === "login" && (
                <label className="flex cursor-pointer items-center gap-3 text-white/90">
                  <input type="checkbox" name="remember" defaultChecked className="size-4 accent-[#fde695]" />
                  Remember me
                </label>
              )}

              {error && (
                <p role="alert" className="rounded-xl bg-red-500/20 px-4 py-2 text-sm text-red-100 ring-1 ring-red-300/40">
                  {error}
                </p>
              )}

              <div className="flex justify-center pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="min-w-44 rounded-xl bg-[#fde695] px-8 py-2.5 text-xl font-bold tracking-wide text-[#1c2452] uppercase shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#ffeeaa] disabled:translate-y-0 disabled:opacity-60"
                >
                  {loading ? "Please wait…" : text.submit}
                </button>
              </div>

              <p className="pt-2 text-center text-sm text-white/80">
                {text.switchText}{" "}
                <Link href={text.switchHref} className="font-semibold text-[#fde695] hover:underline">
                  {text.switchLink}
                </Link>
              </p>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

function Field({ icon, ...props }: { icon: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-[#1c2452] shadow-md ring-[#fde695] transition focus-within:ring-4">
      <input
        {...props}
        aria-label={props.placeholder}
        className="min-w-0 flex-1 bg-transparent text-center text-lg outline-none placeholder:text-[#1c2452]/80"
      />
      <span className="shrink-0">{icon}</span>
    </label>
  );
}

/** Translucent crossing beams over the blue panel. */
function LightRays() {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 1000 670" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ray" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="0,130 1000,0 1000,40 0,220" fill="url(#ray)" />
      <polygon points="340,0 1000,340 1000,210 520,0" fill="url(#ray)" />
      <polygon points="0,330 1000,0 1000,60 0,400" fill="url(#ray)" opacity="0.8" />
      <polygon points="0,355 1000,400 1000,470 0,600" fill="url(#ray)" opacity="0.7" />
      <polygon points="0,560 1000,420 1000,670 0,670" fill="url(#ray)" opacity="0.6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 120 200" className="h-44" aria-hidden>
      <ellipse cx="60" cy="182" rx="54" ry="12" fill="#1c2452" opacity="0.6" />
      <path d="M60 4a56 56 0 0 0-50 81l50 95 50-95A56 56 0 0 0 60 4m0 30a26 26 0 1 1 0 52 26 26 0 0 1 0-52" fill="#fde695" fillRule="evenodd" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 96" className={className} fill="currentColor" aria-hidden>
      <path d="M32 2a24 24 0 0 0-24 24v14h12V26a12 12 0 0 1 24 0v14h12V26A24 24 0 0 0 32 2" />
      <path d="M2 40h60v54H2zm30 14a8 8 0 0 0-4 15v13h8V69a8 8 0 0 0-4-15" fillRule="evenodd" />
    </svg>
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
