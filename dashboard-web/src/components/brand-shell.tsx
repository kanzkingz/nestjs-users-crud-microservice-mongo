import { ReactNode } from "react";

/**
 * Shared frame for every user-side page: cream background with wedges,
 * a blue panel with light beams and a curled shadow underneath.
 */
export function BrandShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-cream px-4 py-10 transition-colors sm:px-8 lg:py-16">
      <div aria-hidden className="absolute inset-0 bg-cream-2 [clip-path:polygon(0_25%,30%_40%,30%_100%,0_100%)]" />
      <div aria-hidden className="absolute inset-0 bg-cream-2 [clip-path:polygon(70%_60%,100%_72%,100%_100%,70%_100%)]" />

      <div className="relative w-full max-w-6xl">
        <div aria-hidden className="absolute inset-x-[5%] -bottom-6 h-16 bg-shade [clip-path:polygon(0_0,100%_0,100%_100%,50%_40%,0_100%)]" />
        <section className={`relative overflow-hidden bg-brand text-white shadow-2xl transition-colors ${className}`}>
          <LightRays />
          {children}
        </section>
      </div>
    </main>
  );
}

/** "CRUD USERS" wordmark with the yellow pin. */
export function BrandMark({ size = "lg" }: { size?: "lg" | "sm" }) {
  return size === "lg" ? (
    <div className="flex flex-col items-center gap-6">
      <p className="text-2xl font-bold tracking-wide uppercase md:text-3xl">CRUD Users</p>
      <PinIcon className="h-44" />
    </div>
  ) : (
    <div className="flex items-center gap-3">
      <PinIcon className="h-9" />
      <p className="text-lg font-bold tracking-wide uppercase">CRUD Users</p>
    </div>
  );
}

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

export function PinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 200" className={className} aria-hidden>
      <ellipse cx="60" cy="182" rx="54" ry="12" fill="#1c2452" opacity="0.6" />
      <path d="M60 4a56 56 0 0 0-50 81l50 95 50-95A56 56 0 0 0 60 4m0 30a26 26 0 1 1 0 52 26 26 0 0 1 0-52" fill="var(--sun)" fillRule="evenodd" />
    </svg>
  );
}

export function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 96" className={className} fill="currentColor" aria-hidden>
      <path d="M32 2a24 24 0 0 0-24 24v14h12V26a12 12 0 0 1 24 0v14h12V26A24 24 0 0 0 32 2" />
      <path d="M2 40h60v54H2zm30 14a8 8 0 0 0-4 15v13h8V69a8 8 0 0 0-4-15" fillRule="evenodd" />
    </svg>
  );
}

/** Primary action: the yellow button used on every page. */
export const primaryButton =
  "rounded-xl bg-sun px-8 py-2.5 font-bold tracking-wide text-navy uppercase shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-sun-hover disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";

/** Smaller yellow button for toolbars and dialogs. */
export const smallButton =
  "rounded-xl bg-sun px-4 py-2 text-sm font-semibold text-navy shadow-md shadow-black/10 transition hover:-translate-y-0.5 hover:bg-sun-hover disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50";

/** Outline button that sits next to smallButton. */
export const ghostButton =
  "rounded-xl border border-line px-4 py-2 text-sm transition hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40";

/** Text field used in dashboard forms. */
export const inputBox =
  "w-full rounded-xl border border-line bg-card px-3 py-2 text-ink outline-none transition placeholder:text-muted focus:ring-2 focus:ring-sun";
