"use client";

import { ChevronLeft, ChevronRight, Pencil, Plus, RefreshCw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Skeleton } from "~/components/ui/skeleton";
import { getAdminPosts, getAdminUsers, getCategories } from "~/service/client/admin.service";
import type { AdminPostQuery, AdminPostRow, CategoryRow, PostStatus } from "~/types";

const LIMIT = 10;

const SKELETON_ROW_KEYS = Array.from({ length: LIMIT }, (_, i) => `skeleton-row-${i}`);

const TABLE_COLUMNS = ["Tiêu đề", "Chuyên mục", "Tác giả", "Trạng thái", "Ngày tạo", "Xuất bản", "Thao tác"];

const selectClass =
  "h-8 border border-input bg-transparent px-2 font-mono text-[.72rem] tracking-[.04em] focus:border-foreground focus:outline-none cursor-pointer";

const labelClass = "font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground";

type AuthorOption = { id: string; username: string };

/* ─── Helpers ─── */

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function statusBadge(status: PostStatus) {
  return status === "published" ? (
    <span className="font-mono text-[.6rem] tracking-widest uppercase text-son">Đã xuất bản</span>
  ) : (
    <span className="font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground">Bản nháp</span>
  );
}

/* ─── Component chính ─── */

export function PostsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /* ── Trạng thái lọc lấy từ URL ── */
  const statusParam = (searchParams.get("status") ?? "") as PostStatus | "";
  const categoryParam = searchParams.get("category") ?? "";
  const authorParam = searchParams.get("author") ?? "";
  const pageParam = Number(searchParams.get("page") ?? "1") || 1;
  const sortByParam = (searchParams.get("sortBy") ?? "createdAt") as AdminPostQuery["sortBy"];
  const sortOrderParam = (searchParams.get("sortOrder") ?? "desc") as "asc" | "desc";

  /* ── Dữ liệu bảng ── */
  const [posts, setPosts] = useState<AdminPostRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  /* ── Lựa chọn cho bộ lọc ── */
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [authors, setAuthors] = useState<AuthorOption[]>([]);

  /* ── Cập nhật URL ── */
  const pushParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  /* ── Tải lựa chọn bộ lọc (một lần). Lỗi thì chỉ mất bộ lọc đó. ── */
  useEffect(() => {
    let cancelled = false;

    getCategories()
      .then((rows) => {
        if (!cancelled) setCategories(rows);
      })
      .catch(() => undefined);

    getAdminUsers({ page: 1, limit: 100, sortBy: "username", sortOrder: "asc" })
      .then((result) => {
        if (!cancelled) setAuthors(result.data.map((u) => ({ id: u.id, username: u.username })));
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  /* ── Tải danh sách bài ── */
  useEffect(() => {
    void reloadKey;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const q: AdminPostQuery = { page: pageParam, limit: LIMIT };
    if (statusParam) q.status = statusParam;
    if (categoryParam) q.category = categoryParam;
    if (authorParam) q.author = authorParam;
    if (sortByParam) q.sortBy = sortByParam;
    if (sortOrderParam) q.sortOrder = sortOrderParam;

    getAdminPosts(q)
      .then((result) => {
        if (!cancelled) {
          setPosts(result.data);
          setTotal(result.total);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Không tải được danh sách bài viết");
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [statusParam, categoryParam, authorParam, pageParam, sortByParam, sortOrderParam, reloadKey]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  /* ── Render ── */
  return (
    <div>
      {/* Tiêu đề */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-foreground pb-[1.3rem]">
        <div>
          <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Quản trị</p>
          <h1
            className="mt-2 font-serif font-medium tracking-[-0.01em]"
            style={{ fontVariationSettings: '"opsz" 100', fontSize: "clamp(1.8rem,3.4vw,2.7rem)" }}
          >
            Bài viết
          </h1>
        </div>
        <Link
          href="/quan-tri/bai-viet/moi"
          className="inline-flex items-center gap-1.5 border border-foreground bg-foreground px-4 py-2 font-mono text-[.68rem] tracking-widest uppercase text-background transition-opacity hover:opacity-80"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          Viết bài
        </Link>
      </div>

      {/* Bộ lọc */}
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-status" className={labelClass}>
            Trạng thái
          </label>
          <select
            id="filter-status"
            value={statusParam}
            onChange={(e) => pushParams({ status: e.target.value || undefined, page: "1" })}
            className={selectClass}
          >
            <option value="">Tất cả</option>
            <option value="published">Đã xuất bản</option>
            <option value="draft">Bản nháp</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-category" className={labelClass}>
            Chuyên mục
          </label>
          <select
            id="filter-category"
            value={categoryParam}
            onChange={(e) => pushParams({ category: e.target.value || undefined, page: "1" })}
            className={`${selectClass} max-w-48`}
          >
            <option value="">Tất cả</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-author" className={labelClass}>
            Tác giả
          </label>
          <select
            id="filter-author"
            value={authorParam}
            onChange={(e) => pushParams({ author: e.target.value || undefined, page: "1" })}
            className={`${selectClass} max-w-48`}
          >
            <option value="">Tất cả</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.username}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-sort" className={labelClass}>
            Sắp xếp
          </label>
          <select
            id="filter-sort"
            value={`${sortByParam ?? "createdAt"}:${sortOrderParam ?? "desc"}`}
            onChange={(e) => {
              const [by, order] = e.target.value.split(":");
              pushParams({ sortBy: by || undefined, sortOrder: order || undefined, page: "1" });
            }}
            className={selectClass}
          >
            <option value="createdAt:desc">Mới nhất</option>
            <option value="createdAt:asc">Cũ nhất</option>
            <option value="updatedAt:desc">Cập nhật gần đây</option>
            <option value="title:asc">Tiêu đề A–Z</option>
            <option value="title:desc">Tiêu đề Z–A</option>
          </select>
        </div>

        {!isLoading && !error && (
          <span className="ml-auto font-mono text-[.65rem] tracking-[.08em] uppercase text-muted-foreground">
            {total.toLocaleString("vi-VN")} bài viết
          </span>
        )}
      </div>

      {/* Nội dung */}
      <div className="mt-4">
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

        {isLoading && !error && (
          <div className="flex flex-col gap-2">
            {SKELETON_ROW_KEYS.map((key) => (
              <Skeleton key={key} className="h-12 w-full" />
            ))}
          </div>
        )}

        {!isLoading && !error && posts !== null && posts.length === 0 && (
          <p className="border border-border py-10 text-center font-mono text-[.68rem] tracking-[.12em] uppercase text-muted-foreground">
            Không có bài viết phù hợp
          </p>
        )}

        {!isLoading && !error && posts !== null && posts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 border-collapse text-sm">
              <thead>
                <tr className="border-b border-border">
                  {TABLE_COLUMNS.map((col) => (
                    <th
                      key={col}
                      className="py-2 pr-4 text-left font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground first:pl-0 last:pr-0"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id} className="border-b border-border last:border-0">
                    <td className="max-w-80 py-3 pr-4">
                      {post.status === "published" ? (
                        <Link
                          data-id={post.id}
                          href={`/bai-viet/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium leading-tight transition-colors hover:text-son"
                        >
                          {post.title}
                        </Link>
                      ) : (
                        <span data-id={post.id} className="font-medium leading-tight">
                          {post.title}
                        </span>
                      )}
                      <p className="mt-0.5 font-mono text-[.58rem] tracking-[.08em] uppercase text-muted-foreground">
                        {post.readingTime} phút đọc
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{post.category?.name ?? "—"}</td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{post.author?.username ?? "—"}</td>
                    <td className="py-3 pr-4">{statusBadge(post.status)}</td>
                    <td className="py-3 pr-4 font-mono text-[.68rem] text-muted-foreground">
                      {formatDate(post.createdAt)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[.68rem] text-muted-foreground">
                      {post.publishedAt ? formatDate(post.publishedAt) : "—"}
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/quan-tri/bai-viet/${post.id}`}
                        className="inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-foreground"
                      >
                        <Pencil className="h-3 w-3" strokeWidth={2} />
                        Sửa
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Phân trang */}
      {!isLoading && !error && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => pushParams({ page: String(pageParam - 1) })}
            disabled={pageParam <= 1}
            className="inline-flex items-center gap-1 border border-border px-3 py-1.5 font-mono text-[.65rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Trước
          </button>

          <span className="font-mono text-[.65rem] tracking-[.08em] uppercase text-muted-foreground">
            Trang {pageParam} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => pushParams({ page: String(pageParam + 1) })}
            disabled={pageParam >= totalPages}
            className="inline-flex items-center gap-1 border border-border px-3 py-1.5 font-mono text-[.65rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            Sau
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}
