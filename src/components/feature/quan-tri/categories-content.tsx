"use client";

import { Check, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "~/components/ui/skeleton";
import { useToast } from "~/hooks/use-toast";
import { createCategory, deleteCategory, getCategories, renameCategory } from "~/service/client/admin.service";
import { revalidateCategories } from "~/service/server/revalidate.action";
import type { CategoryRow } from "~/types";

const NAME_MIN = 2;
const NAME_MAX = 100;
const SKELETON_KEYS = ["cat-skeleton-1", "cat-skeleton-2", "cat-skeleton-3", "cat-skeleton-4"] as const;

/* Cùng luật với CategoryBodyDto ở BE (2–100 ký tự sau khi trim). */
function validateName(raw: string): string | null {
  const name = raw.trim();
  if (name.length < NAME_MIN) return `Tên chuyên mục tối thiểu ${NAME_MIN} ký tự`;
  if (name.length > NAME_MAX) return `Tên chuyên mục tối đa ${NAME_MAX} ký tự`;
  return null;
}

/* Dữ liệu đã lưu ở BE; nếu làm mới cache công khai lỗi thì chỉ bỏ qua. */
async function syncPublicCache() {
  try {
    await revalidateCategories();
  } catch {
    // bỏ qua: cache công khai sẽ tự hết hạn theo cacheLife
  }
}

const inputClass =
  "h-8 w-full border border-input bg-transparent px-3 font-mono text-[.72rem] tracking-[.04em] placeholder:text-muted-foreground focus:border-foreground focus:outline-none disabled:opacity-50";

const iconBtnClass =
  "inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer";

export function CategoriesContent() {
  const toast = useToast();

  /* ── Dữ liệu ── */
  const [categories, setCategories] = useState<CategoryRow[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  /* ── Tạo mới ── */
  const [newName, setNewName] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  /* ── Đổi tên tại chỗ ── */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  /* ── Xóa ── */
  const [pendingDelete, setPendingDelete] = useState<CategoryRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  /* ── Tải dữ liệu ── */
  useEffect(() => {
    void reloadKey;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getCategories()
      .then((rows) => {
        if (!cancelled) {
          setCategories(rows);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Không tải được danh sách chuyên mục");
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  /* ── Tạo mới ── */
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const invalid = validateName(newName);
    if (invalid) {
      setCreateError(invalid);
      return;
    }

    setCreateError(null);
    setIsCreating(true);
    try {
      const created = await createCategory(newName.trim());
      // BE sắp xếp mới nhất lên đầu; chuyên mục mới chưa có bài nên postsCount = 0.
      setCategories((prev) => [{ id: created.id, name: created.name, postsCount: 0 }, ...(prev ?? [])]);
      setNewName("");
      toast(`Đã tạo chuyên mục "${created.name}".`);
      await syncPublicCache();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Tạo chuyên mục thất bại");
    } finally {
      setIsCreating(false);
    }
  }

  /* ── Đổi tên ── */
  function startEdit(category: CategoryRow) {
    setEditingId(category.id);
    setEditName(category.name);
    setEditError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditError(null);
  }

  async function handleRename(e: React.FormEvent, category: CategoryRow) {
    e.preventDefault();
    const invalid = validateName(editName);
    if (invalid) {
      setEditError(invalid);
      return;
    }
    if (editName.trim() === category.name) {
      cancelEdit();
      return;
    }

    setEditError(null);
    setIsSaving(true);
    try {
      const updated = await renameCategory(category.id, editName.trim());
      setCategories((prev) =>
        prev ? prev.map((c) => (c.id === category.id ? { ...c, name: updated.name } : c)) : prev,
      );
      toast(`Đã đổi tên thành "${updated.name}".`);
      cancelEdit();
      await syncPublicCache();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Đổi tên thất bại");
    } finally {
      setIsSaving(false);
    }
  }

  /* ── Xóa ── */
  function openDelete(category: CategoryRow) {
    setPendingDelete(category);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
    setPendingDelete(null);
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setIsDeleting(true);
    try {
      await deleteCategory(target.id);
      setCategories((prev) => (prev ? prev.filter((c) => c.id !== target.id) : prev));
      toast(`Đã xóa chuyên mục "${target.name}".`);
      closeDialog();
      await syncPublicCache();
    } catch (err) {
      // Ví dụ 409: chuyên mục còn bài (kể cả bản nháp mà số đếm công khai không tính).
      toast(err instanceof Error ? err.message : "Xóa chuyên mục thất bại");
      closeDialog();
    } finally {
      setIsDeleting(false);
    }
  }

  /* ── Render ── */
  return (
    <div>
      {/* Tiêu đề */}
      <div className="border-b border-foreground pb-[1.3rem]">
        <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Quản trị</p>
        <h1
          className="mt-2 font-serif font-medium tracking-[-0.01em]"
          style={{ fontVariationSettings: '"opsz" 100', fontSize: "clamp(1.8rem,3.4vw,2.7rem)" }}
        >
          Chuyên mục
        </h1>
      </div>

      {/* Form tạo mới */}
      <form onSubmit={handleCreate} noValidate className="mt-6 max-w-xl">
        <label
          htmlFor="new-category"
          className="mb-1 block font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground"
        >
          Thêm chuyên mục
        </label>
        <div className="flex gap-2">
          <input
            id="new-category"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Tên chuyên mục mới…"
            maxLength={NAME_MAX}
            disabled={isCreating}
            aria-invalid={!!createError}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex shrink-0 items-center gap-1.5 border border-foreground bg-foreground px-4 font-mono text-[.68rem] tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            {isCreating ? "Đang tạo…" : "Tạo"}
          </button>
        </div>
        {createError && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {createError}
          </p>
        )}
      </form>

      {/* Nội dung */}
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

        {isLoading && !error && (
          <div className="flex flex-col gap-2">
            {SKELETON_KEYS.map((key) => (
              <Skeleton key={key} className="h-12 w-full" />
            ))}
          </div>
        )}

        {!isLoading && !error && categories !== null && categories.length === 0 && (
          <p className="border border-border py-10 text-center font-mono text-[.68rem] tracking-[.12em] uppercase text-muted-foreground">
            Chưa có chuyên mục nào
          </p>
        )}

        {!isLoading && !error && categories !== null && categories.length > 0 && (
          <>
            <p className="mb-2 font-mono text-[.65rem] tracking-[.08em] uppercase text-muted-foreground">
              {categories.length.toLocaleString("vi-VN")} chuyên mục · số bài chỉ tính bài đã xuất bản
            </p>
            <ul className="border-t border-border">
              {categories.map((category) => {
                const isEditing = editingId === category.id;
                return (
                  <li key={category.id} className="border-b border-border py-3">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleRename(e, category)}
                        noValidate
                        onKeyDown={(e) => {
                          if (e.key === "Escape") cancelEdit();
                        }}
                      >
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            maxLength={NAME_MAX}
                            disabled={isSaving}
                            aria-label={`Tên mới cho chuyên mục ${category.name}`}
                            aria-invalid={!!editError}
                            className={inputClass}
                            // biome-ignore lint/a11y/noAutofocus: người dùng vừa bấm "Đổi tên" nên đưa con trỏ vào ô nhập
                            autoFocus
                          />
                          <button type="submit" disabled={isSaving} aria-label="Lưu tên mới" className={iconBtnClass}>
                            <Check className="h-3 w-3" strokeWidth={2} />
                            {isSaving ? "Đang lưu…" : "Lưu"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={isSaving}
                            aria-label="Hủy đổi tên"
                            className={iconBtnClass}
                          >
                            <X className="h-3 w-3" strokeWidth={2} />
                            Hủy
                          </button>
                        </div>
                        {editError && (
                          <p role="alert" className="mt-2 text-sm text-destructive">
                            {editError}
                          </p>
                        )}
                      </form>
                    ) : (
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate font-serif text-[1.05rem] font-medium">{category.name}</p>
                          <p className="font-mono text-[.64rem] tracking-[.08em] uppercase text-muted-foreground">
                            {category.postsCount.toLocaleString("vi-VN")} bài
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(category)}
                            disabled={editingId !== null}
                            title="Đổi tên chuyên mục"
                            className={iconBtnClass}
                          >
                            <Pencil className="h-3 w-3" strokeWidth={2} />
                            Đổi tên
                          </button>
                          <button
                            type="button"
                            onClick={() => openDelete(category)}
                            disabled={editingId !== null || category.postsCount > 0}
                            title={
                              category.postsCount > 0 ? "Chuyên mục còn bài viết nên không thể xóa" : "Xóa chuyên mục"
                            }
                            className="inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-destructive hover:text-destructive disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" strokeWidth={2} />
                            Xóa
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {/* Hộp xác nhận xóa */}
      <dialog
        ref={dialogRef}
        className="m-auto w-full max-w-sm border border-border bg-background p-6 backdrop:bg-black/40"
        onClose={() => setPendingDelete(null)}
      >
        <p className="mb-2 font-mono text-[.65rem] tracking-[.14em] uppercase text-son">Xác nhận</p>
        <p className="mb-2 font-serif text-[1.1rem] font-medium">Xóa chuyên mục &ldquo;{pendingDelete?.name}&rdquo;?</p>
        <p className="mb-6 text-sm text-muted-foreground">
          Thao tác này không thể hoàn tác. Nếu chuyên mục còn bài viết (kể cả bản nháp), hệ thống sẽ từ chối.
        </p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={closeDialog}
            disabled={isDeleting}
            className="cursor-pointer border border-border px-4 py-2 font-mono text-[.68rem] tracking-widest uppercase transition-colors hover:border-foreground disabled:opacity-50"
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={() => {
              void handleDelete();
            }}
            disabled={isDeleting}
            className="cursor-pointer border border-foreground bg-foreground px-4 py-2 font-mono text-[.68rem] tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            {isDeleting ? "Đang xóa…" : "Xóa chuyên mục"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
