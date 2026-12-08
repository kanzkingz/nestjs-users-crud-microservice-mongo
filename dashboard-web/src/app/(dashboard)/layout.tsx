import { ReactNode } from "react";
import { AuthProvider } from "@/components/auth-provider";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

// Always renders {children}: the auth and menu checks live in <Protected> inside each page.
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <div className="relative flex flex-1 flex-col bg-cream transition-colors md:flex-row">
        {/* cream wedges, same as user-web's background */}
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-cream-2 [clip-path:polygon(0_25%,30%_40%,30%_100%,0_100%)]" />
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-cream-2 [clip-path:polygon(70%_60%,100%_72%,100%_100%,70%_100%)]" />
        <Sidebar />
        <main className="relative min-w-0 flex-1 space-y-6 px-4 py-6 md:px-8">
          <Topbar />
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
