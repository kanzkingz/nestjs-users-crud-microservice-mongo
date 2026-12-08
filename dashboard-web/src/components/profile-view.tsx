"use client";

import { useAuth } from "./auth-provider";
import { ProfileCard, SettingsCard, SummaryCard } from "./profile";

/** Same two-column layout as user-web's profile page. */
export function ProfileView() {
  const { user, refresh, logout } = useAuth();
  return (
    <div className="grid w-full items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]">
      <div className="space-y-8">
        <SummaryCard user={user} />
        <SettingsCard />
      </div>
      <ProfileCard key={user._id} user={user} onSaved={refresh} onPasswordChanged={logout} />
    </div>
  );
}
