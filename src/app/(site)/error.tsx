"use client";

import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Mã định danh để đối chiếu với log phía server (chỉ có ở lỗi từ Server Component).
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;

  return (
    <section className="wrapper" style={{ paddingBlock: "clamp(4rem,12vw,9rem)" }}>
      <p className="eyebrow text-son">( lỗi — có gì đó trục trặc )</p>
      <h1
        className="mt-5 max-w-[16ch] font-serif font-[460] leading-[1.04] tracking-[-0.02em]"
        style={{ fontVariationSettings: '"opsz" 144', fontSize: "clamp(2.4rem,7vw,5rem)" }}
      >
        Trang này vừa <em className="italic text-son">vấp</em> một chút.
      </h1>
      <p className="my-8 max-w-[46ch] leading-[1.75] text-muted-foreground">
        Có lỗi khi tải nội dung. Đôi khi chỉ là sự cố tạm thời, bạn thử tải lại nhé.
      </p>
      <div className="flex flex-wrap gap-[.8rem]">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex cursor-pointer items-center gap-[.6rem] border border-foreground bg-foreground px-[1.4rem] py-[.9rem] font-mono text-[.7rem] tracking-[.12em] text-background uppercase transition-[.3s] hover:border-son hover:bg-son hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
          Thử lại
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-[.6rem] border border-foreground px-[1.4rem] py-[.9rem] font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Về trang chủ
        </Link>
      </div>
      {digest && (
        <p className="mt-8 font-mono text-[.64rem] tracking-[.08em] text-muted-foreground">Mã lỗi: {digest}</p>
      )}
    </section>
  );
}
