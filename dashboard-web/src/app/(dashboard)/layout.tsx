import { ReactNode } from "react";
import { AuthProvider } from "@/components/auth-provider";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

// Always renders {children}: the auth and menu checks live in <Protected> inside each page.
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 space-y-6 px-4 py-6 md:px-8">
          <Topbar />
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
