import { DashboardHome } from "@/components/dashboard-home";
import { Protected } from "@/components/protected";

export default function DashboardPage() {
  return (
    <Protected>
      <DashboardHome />
    </Protected>
  );
}
