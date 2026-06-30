import { Suspense } from "react";
import { Sidebar, MobileNav } from "@/components/layout/sidebar";
import { PeriodSwitcher } from "@/components/layout/period-switcher";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#0F1117]">
      <Sidebar />
      <MobileNav />
      <main className="flex-1 overflow-y-auto pt-0 lg:pt-0">
        <div className="pt-14 lg:pt-0">
          <div className="flex justify-end px-6 pt-4">
            <Suspense fallback={null}>
              <PeriodSwitcher />
            </Suspense>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
