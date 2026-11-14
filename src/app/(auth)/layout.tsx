import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[calc(100dvh-var(--header-h,60px)-180px)] flex flex-col items-center justify-center px-4 py-12 md:py-16">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
