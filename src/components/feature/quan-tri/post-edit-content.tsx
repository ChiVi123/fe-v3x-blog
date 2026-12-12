"use client";

import { ArrowLeft, ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PostForm } from "~/components/feature/quan-tri/post-form";
import { PostThumbnailField } from "~/components/feature/quan-tri/post-thumbnail-field";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useToast } from "~/hooks/use-toast";
import type { PostFormValues } from "~/lib/post.schema";
import { getPostErrorMessage } from "~/lib/post-error";
import { dateFormat } from "~/lib/utils";
import { changePostStatus, deletePost, getCategories, getMyPost, updatePost } from "~/service/client/admin.service";
import { uploadImage } from "~/service/client/images.service";
import { revalidatePosts } from "~/service/server/revalidate.action";
import type { CategoryRow, ManagedPost, PostStatus } from "~/types";

/* Làm mới cache công khai; nếu lỗi thì bỏ qua vì dữ liệu đã lưu ở BE. */
async function syncPublicCache() {
  try {
    await revalidatePosts();
  } catch {
    // bỏ qua: cache công khai sẽ tự hết hạn theo cacheLife
  }
}

export function PostEditContent({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();

  /* ── Dữ liệu ── */
  const [post, setPost] = useState<ManagedPost | null>(null);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  /* ── Trạng thái xuất bản ── */
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  /* ── Xóa ── */
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    void reloadKey;
    let cancelled = false;

    Promise.all([getMyPost(id), getCategories()])
      .then(([loadedPost, loadedCategories]) => {
        if (!cancelled) {
          setPost(loadedPost);
          setCategories(loadedCategories);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getPostErrorMessage(err, "Không tải được bài viết"));
      });

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  async function handleSave(values: PostFormValues) {
    // Lỗi (409 trùng tiêu đề...) được ném lên để PostForm hiển thị.
    const updated = await updatePost(id, values);
    setPost((prev) => (prev ? { ...prev, ...updated } : prev));
    await syncPublicCache();
    toast("Đã lưu thay đổi.");
  }

  async function handleUploadThumbnail(file: File, alt: string) {
    // Lỗi được ném lên để PostThumbnailField hiển thị.
    const image = await uploadImage(file, alt);
    const updated = await updatePost(id, { thumbnailId: image.id });
    setPost((prev) =>
      prev
        ? {
            ...prev,
            ...updated,
            thumbnail: { id: image.id, url: image.url, alt: image.alt, metadata: image.metadata },
          }
        : prev,
    );
    await syncPublicCache();
    toast("Đã cập nhật ảnh đại diện.");
  }

  async function handleChangeStatus(status: PostStatus) {
    setStatusError(null);
    setIsChangingStatus(true);
    try {
      const updated = await changePostStatus(id, status);
      setPost((prev) => (prev ? { ...prev, ...updated } : prev));
      toast(status === "published" ? "Đã xuất bản bài viết." : "Đã gỡ bài viết về bản nháp.");
      await syncPublicCache();
    } catch (err) {
      setStatusError(getPostErrorMessage(err));
    } finally {
      setIsChangingStatus(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deletePost(id);
      await syncPublicCache();
      toast("Đã xóa bài viết.");
      router.push("/quan-tri/bai-viet");
    } catch (err) {
      toast(getPostErrorMessage(err, "Xóa bài viết thất bại"));
      setDeleteOpen(false);
      setIsDeleting(false);
    }
  }

  const isPublished = post?.status === "published";

  return (
    <div className="max-w-3xl">
      <Link
        href="/quan-tri/bai-viet"
        className="mb-6 inline-flex items-center gap-2 font-mono text-[.68rem] tracking-[.14em] uppercase text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Tất cả bài viết
      </Link>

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

      {!error && !post && (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {!error && post && (
        <>
          {/* Tiêu đề + thông tin */}
          <div className="border-b border-foreground pb-[1.3rem]">
            <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Quản trị</p>
            <h1
              className="mt-2 font-serif font-medium tracking-[-0.01em]"
              style={{ fontVariationSettings: '"opsz" 100', fontSize: "clamp(1.8rem,3.4vw,2.7rem)" }}
            >
              Sửa bài viết
            </h1>
            <p className="mt-3 font-mono text-[.64rem] tracking-[.08em] uppercase text-muted-foreground">
              {isPublished ? <span className="text-son">Đã xuất bản</span> : "Bản nháp"} · Tác giả:{" "}
              {post.author?.username ?? "—"} · Tạo {dateFormat(post.createdAt, "long")} · {post.readingTime} phút đọc
            </p>
            {isPublished && (
              <Link
                href={`/bai-viet/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[.64rem] tracking-widest uppercase transition-colors hover:text-son"
              >
                <ExternalLink className="h-3 w-3" strokeWidth={2} />
                Xem trên trang công khai
              </Link>
            )}
          </div>

          {/* Ảnh đại diện (chỉ xem; upload làm ở bước sau) */}
          <section className="mt-8">
            <PostThumbnailField thumbnail={post.thumbnail} onUpload={handleUploadThumbnail} />
          </section>

          {/* Form sửa */}
          <section className="mt-8">
            <PostForm
              key={post.id}
              categories={categories}
              defaultValues={{ title: post.title, content: post.content, categoryId: post.categoryId }}
              submitLabel="Lưu thay đổi"
              onSubmit={handleSave}
            />
          </section>

          {/* Xuất bản / Xóa */}
          <section className="mt-10 border-t border-border pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant={isPublished ? "outline" : "default"}
                disabled={isChangingStatus}
                onClick={() => handleChangeStatus(isPublished ? "draft" : "published")}
              >
                {isChangingStatus ? "Đang xử lý…" : isPublished ? "Gỡ về bản nháp" : "Xuất bản"}
              </Button>

              <Button
                type="button"
                variant="destructive"
                className="ml-auto"
                disabled={isChangingStatus}
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                Xóa bài viết
              </Button>
            </div>
            {statusError && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {statusError}
              </p>
            )}
          </section>

          {/* Hộp xác nhận xóa */}
          <AlertDialog
            open={deleteOpen}
            onOpenChange={(open) => {
              if (!isDeleting) setDeleteOpen(open);
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Xóa bài viết &ldquo;{post.title}&rdquo;?</AlertDialogTitle>
                <AlertDialogDescription>
                  Thao tác này không thể hoàn tác. Bài viết sẽ bị xóa khỏi hệ thống.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={() => {
                    void handleDelete();
                  }}
                >
                  {isDeleting ? "Đang xóa…" : "Xóa bài viết"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
