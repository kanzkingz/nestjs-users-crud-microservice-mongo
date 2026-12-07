import type { Metadata } from "next";
import { Protected } from "@/components/protected";
import { UserManager } from "@/components/user-manager";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return (
    <Protected>
      <UserManager title="Users" role="user" />
    </Protected>
  );
}
