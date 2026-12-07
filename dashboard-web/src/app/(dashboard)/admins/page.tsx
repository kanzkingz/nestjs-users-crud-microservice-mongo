import { UserManager } from "@/components/user-manager";

// Only in the superAdmin menu; MenuGuard blocks other roles, dashboard-api enforces it too.
export default function AdminsPage() {
  return <UserManager title="Admins" role="admin" />;
}
