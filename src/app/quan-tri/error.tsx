"use client";

import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Mã định danh để đối chiếu với log phía server (chỉ có ở lỗi từ Server Component).
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;

  return (
    <div className="max-w-3xl">
      <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Quản trị</p>
      <h1
        className="mt-2 font-serif font-medium tracking-[-0.01em]"
        style={{ fontVariationSettings: '"opsz" 100', fontSize: "clamp(1.8rem,3.4vw,2.7rem)" }}
      >
        Có lỗi khi tải trang quản trị
      </h1>
      <p className="my-6 max-w-[46ch] text-sm leading-[1.75] text-muted-foreground">
        Đôi khi chỉ là sự cố tạm thời. Bạn thử tải lại, hoặc quay về trang tổng quan.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex cursor-pointer items-center gap-2 border border-foreground bg-foreground px-4 py-2 font-mono text-[.7rem] tracking-[.12em] uppercase text-background transition-[.3s] hover:border-son hover:bg-son hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
          Thử lại
        </button>
        <Link
          href="/quan-tri"
          className="inline-flex items-center gap-2 border border-foreground px-4 py-2 font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Về tổng quan
        </Link>
      </div>
      {digest && (
        <p className="mt-6 font-mono text-[.64rem] tracking-[.08em] text-muted-foreground">Mã lỗi: {digest}</p>
      )}
    </div>
  );
}
