"use client";

import { useEffect, useSyncExternalStore } from "react";

/** Browser-only preferences, saved in localStorage and shared across tabs. */
export type Theme = "light" | "dark" | "system";
export type Lang = "en" | "th";
export type Notify = "allow" | "mute";

const DEFAULTS = { theme: "system" as Theme, lang: "en" as Lang, notify: "allow" as Notify };
type Prefs = typeof DEFAULTS;
const key = (k: keyof Prefs) => `user-web.${k}`;

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function read<K extends keyof Prefs>(k: K): Prefs[K] {
  try {
    return (localStorage.getItem(key(k)) as Prefs[K]) ?? DEFAULTS[k];
  } catch {
    return DEFAULTS[k];
  }
}

export function usePref<K extends keyof Prefs>(k: K): [Prefs[K], (v: Prefs[K]) => void] {
  const value = useSyncExternalStore(subscribe, () => read(k), () => DEFAULTS[k]);
  const set = (v: Prefs[K]) => {
    try {
      localStorage.setItem(key(k), v);
    } catch {}
    listeners.forEach((l) => l());
  };
  return [value, set];
}

/** Keeps <html class="dark"> in sync with the theme preference (and the OS when it's "system"). */
export function useApplyTheme(theme: Theme) {
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && media.matches));
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
}

export const TEXT = {
  en: {
    myProfile: "My Profile",
    settings: "Settings",
    notification: "Notification",
    allow: "Allow",
    mute: "Mute",
    logout: "Log Out",
    theme: "Theme",
    language: "Language",
    light: "Light",
    dark: "Dark",
    system: "System",
    name: "Name",
    email: "Email account",
    mobile: "Mobile number",
    location: "Location",
    namePh: "your name",
    emailPh: "Add email",
    mobilePh: "Add number",
    locationPh: "Add location",
    save: "Save Change",
    saving: "Saving…",
    saved: "Saved",
    changePhoto: "Change photo",
    removePhoto: "Remove photo",
    close: "Close",
    memberSince: "Member since",
    loading: "Loading…",
    loadError: "Could not load your profile",
    photoTooBig: "That image couldn't be read. Try a PNG or JPEG.",
  },
  th: {
    myProfile: "โปรไฟล์ของฉัน",
    settings: "ตั้งค่า",
    notification: "การแจ้งเตือน",
    allow: "อนุญาต",
    mute: "ปิดเสียง",
    logout: "ออกจากระบบ",
    theme: "ธีม",
    language: "ภาษา",
    light: "สว่าง",
    dark: "มืด",
    system: "ตามระบบ",
    name: "ชื่อ",
    email: "อีเมล",
    mobile: "เบอร์มือถือ",
    location: "ที่อยู่",
    namePh: "ชื่อของคุณ",
    emailPh: "เพิ่มอีเมล",
    mobilePh: "เพิ่มเบอร์",
    locationPh: "เพิ่มที่อยู่",
    save: "บันทึก",
    saving: "กำลังบันทึก…",
    saved: "บันทึกแล้ว",
    changePhoto: "เปลี่ยนรูป",
    removePhoto: "ลบรูป",
    close: "ปิด",
    memberSince: "สมาชิกตั้งแต่",
    loading: "กำลังโหลด…",
    loadError: "โหลดโปรไฟล์ไม่สำเร็จ",
    photoTooBig: "อ่านรูปนี้ไม่ได้ ลองใช้ PNG หรือ JPEG",
  },
} satisfies Record<Lang, Record<string, string>>;

export type Text = (typeof TEXT)["en"];
