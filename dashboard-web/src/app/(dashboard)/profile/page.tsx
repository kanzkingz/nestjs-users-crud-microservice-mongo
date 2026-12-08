import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";
import { Protected } from "@/components/protected";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <Protected>
      <ProfileView />
    </Protected>
  );
}
