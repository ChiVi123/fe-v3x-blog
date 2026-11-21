import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminGate } from "~/components/feature/quan-tri/admin-gate";
import { CmsSidebar } from "~/components/layouts/cms-sidebar";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s — Quản trị TẠP." },
  robots: { index: false, follow: false },
};

export default function CmsLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGate>
      <div className="flex min-h-dvh flex-col md:flex-row">
        <CmsSidebar />
        <main id="main" className="min-w-0 flex-1 p-6 md:p-10">
          {children}
        </main>
      </div>
    </AdminGate>
  );
}
