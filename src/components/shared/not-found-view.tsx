import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function NotFoundView() {
  return (
    <section className="wrapper w-full" style={{ paddingBlock: "clamp(4rem,12vw,9rem)" }}>
      <p className="eyebrow text-son">( 404 — không tìm thấy )</p>
      <h1
        className="mt-5 max-w-[16ch] font-serif font-[460] leading-[1.04] tracking-[-0.02em]"
        style={{ fontVariationSettings: '"opsz" 144', fontSize: "clamp(2.4rem,7vw,5rem)" }}
      >
        Trang này đã <em className="italic text-son">lạc</em> khỏi tạp chí.
      </h1>
      <p className="my-8 max-w-[46ch] leading-[1.75] text-muted-foreground">
        Đường dẫn có thể đã đổi, bài viết đã được gỡ xuống, hoặc địa chỉ bị gõ nhầm. Thử quay về trang chủ hoặc xem kho
        bài viết nhé.
      </p>
      <div className="flex flex-wrap gap-[.8rem]">
        <Link
          href="/"
          className="group inline-flex items-center gap-[.6rem] border border-foreground bg-foreground px-[1.4rem] py-[.9rem] font-mono text-[.7rem] tracking-[.12em] text-background uppercase transition-[.3s] hover:border-son hover:bg-son hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-[transform_.3s] group-hover:-translate-x-0.75" strokeWidth={2} />
          Về trang chủ
        </Link>
        <Link
          href="/bai-viet"
          className="inline-flex items-center gap-[.6rem] border border-foreground px-[1.4rem] py-[.9rem] font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
        >
          Tất cả bài viết
        </Link>
      </div>
    </section>
  );
}
