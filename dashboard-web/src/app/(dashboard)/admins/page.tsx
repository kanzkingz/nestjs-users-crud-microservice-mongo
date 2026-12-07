import type { Metadata } from "next";
import { Protected } from "@/components/protected";
import { UserManager } from "@/components/user-manager";

export const metadata: Metadata = { title: "Admins" };

// Only in the superAdmin menu: <Protected> blocks other roles, and dashboard-api enforces it too.
export default function AdminsPage() {
  return (
    <Protected>
      <UserManager title="Admins" role="admin" />
    </Protected>
  );
}
