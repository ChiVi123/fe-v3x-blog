import { type ReactNode, Suspense } from "react";
import SiteFooter from "~/components/layouts/site-footer";
import SiteHeader from "~/components/layouts/site-header";
import { HoverPreview } from "~/components/shared/hover-preview";
import { ResumeBar } from "~/components/shared/resume-bar";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grain flex min-h-dvh flex-col">
      <Suspense
        fallback={
          <header className="sticky top-0 z-50 bg-(--background)/85 backdrop-blur border-b border-border h-(--header-h)" />
        }
      >
        <SiteHeader />
      </Suspense>

      <main id="main" className="flex-1">
        {children}
      </main>

      <SiteFooter />
      <ResumeBar />
      <HoverPreview />
    </div>
  );
}
