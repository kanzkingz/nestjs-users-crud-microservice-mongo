import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile-form";
import { Protected } from "@/components/protected";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <Protected>
      <ProfileForm />
    </Protected>
  );
}
