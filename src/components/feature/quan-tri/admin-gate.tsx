"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { Skeleton } from "~/components/ui/skeleton";
import { useAuth } from "~/hooks/use-auth";

export function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) router.replace("/dang-nhap");
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="wrapper flex flex-col gap-4 py-12">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="wrapper flex flex-col items-start gap-4 py-12">
        <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">403</p>
        <h1 className="font-serif text-3xl font-medium">Bạn không có quyền truy cập khu vực này</h1>
        <Link
          href="/"
          className="inline-flex font-mono text-[.7rem] tracking-[.12em] uppercase px-[1.4rem] py-[.9rem] border border-foreground transition-[.3s] hover:bg-foreground hover:text-background"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
