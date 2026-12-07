"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api, AuthResult, setToken } from "@/lib/api";

type Mode = "login" | "register";

const copy = {
  login: {
    title: "Sign in",
    submit: "Sign in",
    switchText: "No account yet?",
    switchLink: "Create one",
    switchHref: "/register",
  },
  register: {
    title: "Create your account",
    submit: "Create account",
    switchText: "Already have an account?",
    switchLink: "Sign in",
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
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    // drop empty optional fields so validation doesn't reject them
    const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ""));
    try {
      const result = await api<AuthResult>(`/authentication/${mode}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setToken(result.accessToken);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/15"
      >
        <h1 className="text-xl font-semibold">{text.title}</h1>
        <Field label="Username" name="username" autoComplete="username" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "register" ? 8 : undefined}
          required
        />
        {mode === "register" && (
          <>
            <Field label="Name (optional)" name="name" autoComplete="name" />
            <Field label="Email (optional)" name="email" type="email" autoComplete="email" />
          </>
        )}
        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Please wait…" : text.submit}
        </button>
        <p className="text-center text-sm opacity-80">
          {text.switchText}{" "}
          <Link href={text.switchHref} className="font-medium text-blue-600 hover:underline">
            {text.switchLink}
          </Link>
        </p>
      </form>
    </main>
  );
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{label}</span>
      <input
        {...props}
        className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-600 dark:border-white/20"
      />
    </label>
  );
}
