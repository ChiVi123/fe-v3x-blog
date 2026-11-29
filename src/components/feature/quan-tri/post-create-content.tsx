"use client";

import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PostForm } from "~/components/feature/quan-tri/post-form";
import { Skeleton } from "~/components/ui/skeleton";
import { useToast } from "~/hooks/use-toast";
import type { PostFormValues } from "~/lib/post.schema";
import { createPost, getCategories } from "~/service/client/admin.service";
import { revalidatePosts } from "~/service/server/revalidate.action";
import type { CategoryRow } from "~/types";

/* Làm mới cache công khai; nếu lỗi thì bỏ qua vì bài đã lưu ở BE. */
async function syncPublicCache() {
  try {
    await revalidatePosts();
  } catch {
    // bỏ qua: cache công khai sẽ tự hết hạn theo cacheLife
  }
}

export function PostCreateContent() {
  const router = useRouter();
  const toast = useToast();

  const [categories, setCategories] = useState<CategoryRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    void reloadKey;
    let cancelled = false;

    getCategories()
      .then((rows) => {
        if (!cancelled) setCategories(rows);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Không tải được danh sách chuyên mục");
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleCreate(values: PostFormValues) {
    // Lỗi (409 trùng tiêu đề...) được ném lên để PostForm hiển thị.
    const created = await createPost(values);
    await syncPublicCache();
    toast(`Đã tạo bản nháp "${created.title}".`);
    router.push(`/quan-tri/bai-viet/${created.id}`);
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/quan-tri/bai-viet"
        className="mb-6 inline-flex items-center gap-2 font-mono text-[.68rem] tracking-[.14em] uppercase text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Tất cả bài viết
      </Link>

      <div className="border-b border-foreground pb-[1.3rem]">
        <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Quản trị</p>
        <h1
          className="mt-2 font-serif font-medium tracking-[-0.01em]"
          style={{ fontVariationSettings: '"opsz" 100', fontSize: "clamp(1.8rem,3.4vw,2.7rem)" }}
        >
          Viết bài mới
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bài mới luôn là bản nháp. Thêm ảnh đại diện ở trang sửa rồi mới xuất bản được.
        </p>
      </div>

      <div className="mt-8">
        {error && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border p-6">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setReloadKey((k) => k + 1);
              }}
              className="inline-flex cursor-pointer items-center gap-2 border border-foreground px-4 py-2 font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
              Thử lại
            </button>
          </div>
        )}

        {!error && categories === null && (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        )}

        {!error && categories !== null && categories.length === 0 && (
          <div className="flex flex-col items-start gap-4 border border-border p-6">
            <p className="text-sm text-muted-foreground">
              Chưa có chuyên mục nào. Hãy tạo ít nhất một chuyên mục trước khi viết bài.
            </p>
            <Link
              href="/quan-tri/chuyen-muc"
              className="inline-flex border border-foreground px-4 py-2 font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
            >
              Đến trang chuyên mục
            </Link>
          </div>
        )}

        {!error && categories !== null && categories.length > 0 && (
          <PostForm categories={categories} submitLabel="Tạo bản nháp" onSubmit={handleCreate} />
        )}
      </div>
    </div>
  );
}
