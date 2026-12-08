"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark, BrandShell } from "@/components/brand-shell";
import { MenuCard, ProfileCard, SettingsCard } from "@/components/profile";
import { api, getToken, setToken, User } from "@/lib/api";
import { TEXT, useApplyTheme, usePref } from "@/lib/prefs";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [showProfile, setShowProfile] = useState(true);
  const [showSettings, setShowSettings] = useState(true);
  const [theme, setTheme] = usePref("theme");
  const [lang, setLang] = usePref("lang");
  const [notify, setNotify] = usePref("notify");
  const t = TEXT[lang] ?? TEXT.en;
  useApplyTheme(theme);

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

  return (
    <BrandShell className="px-4 py-8 sm:px-10 sm:py-10">
      <div lang={lang} className="relative">
        <header className="mb-8 flex items-center justify-between">
          <BrandMark size="sm" />
        </header>
        {error ? (
          <p className="mx-auto w-fit rounded-xl bg-card px-6 py-4 text-red-600">
            {t.loadError}: {error}
          </p>
        ) : !user ? (
          <p className="py-24 text-center text-white/80">{t.loading}</p>
        ) : (
          <div className="mx-auto grid w-full max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)] lg:gap-12">
            <div className="space-y-8">
              <MenuCard
                user={user}
                t={t}
                active={
                  showProfile ? "profile" : showSettings ? "settings" : null
                }
                notify={notify}
                onNotify={setNotify}
                onProfile={() => setShowProfile(true)}
                onSettings={() => setShowSettings((s) => !s)}
                onLogout={logout}
              />
              {showSettings && (
                <SettingsCard
                  t={t}
                  theme={theme}
                  lang={lang}
                  onTheme={setTheme}
                  onLang={setLang}
                  onClose={() => setShowSettings(false)}
                />
              )}
            </div>
            {showProfile && (
              <ProfileCard
                key={user._id}
                user={user}
                t={t}
                onSaved={setUser}
                onClose={() => setShowProfile(false)}
              />
            )}
          </div>
        )}
      </div>
    </BrandShell>
  );
}
