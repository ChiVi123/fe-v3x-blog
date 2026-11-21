"use client";

import { ChevronLeft, ChevronRight, Lock, RefreshCw, Search, Shield, ShieldOff, Unlock } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Skeleton } from "~/components/ui/skeleton";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { getAdminUsers, updateAdminUserRole, updateAdminUserStatus } from "~/service/client/admin.service";
import type { AdminUser, AdminUserQuery, UserRole, UserStatus } from "~/types";

const LIMIT = 10;

const SKELETON_ROW_KEYS = Array.from({ length: LIMIT }, (_, i) => `skeleton-row-${i}`);

/* ─── Helpers ─── */

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function roleBadge(role: UserRole) {
  return role === "admin" ? (
    <span className="inline-flex items-center gap-1 font-mono text-[.6rem] tracking-widest uppercase text-son">
      <Shield className="h-3 w-3" strokeWidth={2} />
      Quản trị
    </span>
  ) : (
    <span className="font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground">Người dùng</span>
  );
}

function statusBadge(status: UserStatus) {
  return status === "banned" ? (
    <span className="font-mono text-[.6rem] tracking-widest uppercase text-destructive">Bị khóa</span>
  ) : (
    <span className="font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground">Hoạt động</span>
  );
}

/* ─── Hộp xác nhận (native <dialog>) ─── */

type ConfirmDialogProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
};

function ConfirmDialog({
  dialogRef,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  isPending,
}: ConfirmDialogProps) {
  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-full max-w-sm border border-border bg-background p-6 backdrop:bg-black/40"
      onClose={onCancel}
    >
      <p className="font-mono text-[.65rem] tracking-[.14em] uppercase text-son mb-2">Xác nhận</p>
      <p className="font-serif font-medium text-[1.1rem] mb-2">{title}</p>
      <p className="text-sm text-muted-foreground mb-6">{description}</p>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="font-mono text-[.68rem] tracking-widest uppercase px-4 py-2 border border-border hover:border-foreground transition-colors disabled:opacity-50 cursor-pointer"
        >
          Huỷ
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className="font-mono text-[.68rem] tracking-widest uppercase px-4 py-2 border border-foreground bg-foreground text-background hover:opacity-80 transition-opacity disabled:opacity-50 cursor-pointer"
        >
          {isPending ? "Đang xử lý…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

/* ─── Component chính ─── */

export function UsersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user: currentUser } = useAuth();
  const toast = useToast();

  /* ── Lấy trạng thái lọc từ URL ── */
  const queryParam = searchParams.get("query") ?? "";
  const roleParam = (searchParams.get("role") ?? "") as UserRole | "";
  const statusParam = (searchParams.get("status") ?? "") as UserStatus | "";
  const pageParam = Number(searchParams.get("page") ?? "1") || 1;
  const sortByParam = (searchParams.get("sortBy") ?? "createdAt") as AdminUserQuery["sortBy"];
  const sortOrderParam = (searchParams.get("sortOrder") ?? "desc") as "asc" | "desc";

  /* ── State dữ liệu ── */
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  /* ── Debounce ô tìm kiếm ── */
  const [searchInput, setSearchInput] = useState(queryParam);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Đồng bộ ô tìm kiếm khi query trên URL thay đổi từ bên ngoài */
  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  /* ── Helpers cập nhật URL ── */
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

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushParams({ query: value || undefined, page: "1" });
    }, 400);
  };

  const handleRoleFilter = (value: string) => {
    pushParams({ role: value || undefined, page: "1" });
  };

  const handleStatusFilter = (value: string) => {
    pushParams({ status: value || undefined, page: "1" });
  };

  const handleSortChange = (sortBy: string, sortOrder: string) => {
    pushParams({ sortBy: sortBy || undefined, sortOrder: sortOrder || undefined, page: "1" });
  };

  const handlePageChange = (newPage: number) => {
    pushParams({ page: String(newPage) });
  };

  /* ── Tải dữ liệu ── */
  useEffect(() => {
    void reloadKey;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const q: AdminUserQuery = {
      page: pageParam,
      limit: LIMIT,
    };
    if (queryParam) q.query = queryParam;
    if (roleParam) q.role = roleParam;
    if (statusParam) q.status = statusParam;
    if (sortByParam) q.sortBy = sortByParam;
    if (sortOrderParam) q.sortOrder = sortOrderParam;

    getAdminUsers(q)
      .then((result) => {
        if (!cancelled) {
          setUsers(result.data);
          setTotal(result.total);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Không tải được danh sách người dùng");
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryParam, roleParam, statusParam, pageParam, sortByParam, sortOrderParam, reloadKey]);

  /* ── Thao tác (đổi role / status) ── */
  type PendingAction =
    | { type: "role"; user: AdminUser; newRole: UserRole }
    | { type: "status"; user: AdminUser; newStatus: UserStatus };

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null); // userId đang xử lý
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openConfirm = (action: PendingAction) => {
    setPendingAction(action);
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setPendingAction(null);
  };

  const handleConfirm = async () => {
    if (!pendingAction) return;
    const { user } = pendingAction;
    setActionInProgress(user.id);
    try {
      if (pendingAction.type === "role") {
        const updated = await updateAdminUserRole(user.id, pendingAction.newRole);
        setUsers((prev) =>
          prev ? prev.map((u) => (u.id === user.id ? { ...u, ...updated, postsCount: u.postsCount } : u)) : prev,
        );
        toast(
          `Đã đổi vai trò của "${user.username}" thành ${pendingAction.newRole === "admin" ? "Quản trị viên" : "Người dùng"}.`,
        );
      } else {
        const updated = await updateAdminUserStatus(user.id, pendingAction.newStatus);
        setUsers((prev) =>
          prev ? prev.map((u) => (u.id === user.id ? { ...u, ...updated, postsCount: u.postsCount } : u)) : prev,
        );
        toast(`Đã ${pendingAction.newStatus === "banned" ? "khóa" : "mở khóa"} tài khoản "${user.username}".`);
      }
      closeDialog();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Thao tác thất bại");
      closeDialog();
    } finally {
      setActionInProgress(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  /* ── Nhãn hộp xác nhận ── */
  const confirmTitle = (() => {
    if (!pendingAction) return "";
    if (pendingAction.type === "role") {
      return pendingAction.newRole === "admin"
        ? `Nâng quyền "${pendingAction.user.username}" thành Quản trị viên?`
        : `Hạ quyền "${pendingAction.user.username}" thành Người dùng?`;
    }
    return pendingAction.newStatus === "banned"
      ? `Khóa tài khoản "${pendingAction.user.username}"?`
      : `Mở khóa tài khoản "${pendingAction.user.username}"?`;
  })();

  const confirmDesc = (() => {
    if (!pendingAction) return "";
    if (pendingAction.type === "role") {
      return pendingAction.newRole === "admin"
        ? "Quản trị viên có toàn quyền truy cập hệ thống. Hãy chắc chắn trước khi thực hiện."
        : "Người dùng sẽ không còn quyền truy cập trang quản trị.";
    }
    return pendingAction.newStatus === "banned"
      ? "Người dùng sẽ không thể đăng nhập cho đến khi được mở khóa."
      : "Người dùng sẽ có thể đăng nhập và sử dụng hệ thống bình thường.";
  })();

  const confirmLabel = (() => {
    if (!pendingAction) return "Xác nhận";
    if (pendingAction.type === "role") return pendingAction.newRole === "admin" ? "Nâng quyền" : "Hạ quyền";
    return pendingAction.newStatus === "banned" ? "Khóa tài khoản" : "Mở khóa";
  })();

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
          Người dùng
        </h1>
      </div>

      {/* Bộ lọc */}
      <div className="mt-6 flex flex-wrap items-end gap-3">
        {/* Ô tìm kiếm */}
        <div className="relative min-w-48 flex-1">
          <Search
            className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.8}
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Tìm theo tên hoặc email…"
            className="h-8 w-full border border-input bg-transparent pl-8 pr-3 font-mono text-[.72rem] tracking-[.04em] placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
          />
        </div>

        {/* Lọc vai trò */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-role"
            className="font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground"
          >
            Vai trò
          </label>
          <select
            id="filter-role"
            value={roleParam}
            onChange={(e) => handleRoleFilter(e.target.value)}
            className="h-8 border border-input bg-transparent px-2 font-mono text-[.72rem] tracking-[.04em] focus:border-foreground focus:outline-none cursor-pointer"
          >
            <option value="">Tất cả</option>
            <option value="admin">Quản trị viên</option>
            <option value="user">Người dùng</option>
          </select>
        </div>

        {/* Lọc trạng thái */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-status"
            className="font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground"
          >
            Trạng thái
          </label>
          <select
            id="filter-status"
            value={statusParam}
            onChange={(e) => handleStatusFilter(e.target.value)}
            className="h-8 border border-input bg-transparent px-2 font-mono text-[.72rem] tracking-[.04em] focus:border-foreground focus:outline-none cursor-pointer"
          >
            <option value="">Tất cả</option>
            <option value="active">Hoạt động</option>
            <option value="banned">Bị khóa</option>
          </select>
        </div>

        {/* Sắp xếp */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-sort"
            className="font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground"
          >
            Sắp xếp
          </label>
          <select
            id="filter-sort"
            value={`${sortByParam ?? "createdAt"}:${sortOrderParam ?? "desc"}`}
            onChange={(e) => {
              const [by, order] = e.target.value.split(":");
              handleSortChange(by, order);
            }}
            className="h-8 border border-input bg-transparent px-2 font-mono text-[.72rem] tracking-[.04em] focus:border-foreground focus:outline-none cursor-pointer"
          >
            <option value="createdAt:desc">Mới nhất</option>
            <option value="createdAt:asc">Cũ nhất</option>
            <option value="username:asc">Tên A–Z</option>
            <option value="username:desc">Tên Z–A</option>
            <option value="email:asc">Email A–Z</option>
          </select>
        </div>

        {/* Tổng số */}
        {!isLoading && !error && (
          <span className="font-mono text-[.65rem] tracking-[.08em] uppercase text-muted-foreground ml-auto">
            {total.toLocaleString("vi-VN")} người dùng
          </span>
        )}
      </div>

      {/* Nội dung */}
      <div className="mt-4">
        {/* Trạng thái: lỗi */}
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

        {/* Trạng thái: đang tải */}
        {isLoading && !error && (
          <div className="flex flex-col gap-2">
            {SKELETON_ROW_KEYS.map((key) => (
              <Skeleton key={key} className="h-12 w-full" />
            ))}
          </div>
        )}

        {/* Trạng thái: rỗng */}
        {!isLoading && !error && users !== null && users.length === 0 && (
          <p className="py-10 text-center font-mono text-[.68rem] tracking-[.12em] uppercase text-muted-foreground border border-border">
            Không có người dùng phù hợp
          </p>
        )}

        {/* Trạng thái: có dữ liệu */}
        {!isLoading && !error && users !== null && users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 border-collapse text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Tên người dùng", "Email", "Vai trò", "Trạng thái", "Bài viết", "Ngày tạo", "Thao tác"].map(
                    (col) => (
                      <th
                        key={col}
                        className="py-2 pr-4 text-left font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground first:pl-0 last:pr-0"
                      >
                        {col}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = currentUser?.id === user.id;
                  const isDisabled = isSelf || actionInProgress === user.id;
                  return (
                    <tr key={user.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium leading-tight">{user.username}</span>
                          {isSelf && (
                            <span className="font-mono text-[.58rem] tracking-[.08em] text-muted-foreground">
                              Tài khoản của bạn
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground text-xs">{user.email}</td>
                      <td className="py-3 pr-4">{roleBadge(user.role)}</td>
                      <td className="py-3 pr-4">{statusBadge(user.status)}</td>
                      <td className="py-3 pr-4 font-mono text-[.72rem]">{user.postsCount.toLocaleString("vi-VN")}</td>
                      <td className="py-3 pr-4 font-mono text-[.68rem] text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          {/* Đổi vai trò */}
                          {user.role === "user" ? (
                            <button
                              type="button"
                              disabled={isDisabled}
                              onClick={() => openConfirm({ type: "role", user, newRole: "admin" })}
                              title="Nâng lên Quản trị viên"
                              className="inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                            >
                              <Shield className="h-3 w-3" strokeWidth={2} />
                              Nâng quyền
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isDisabled}
                              onClick={() => openConfirm({ type: "role", user, newRole: "user" })}
                              title="Hạ xuống Người dùng"
                              className="inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                            >
                              <ShieldOff className="h-3 w-3" strokeWidth={2} />
                              Hạ quyền
                            </button>
                          )}

                          {/* Khóa / mở khóa */}
                          {user.status === "active" ? (
                            <button
                              type="button"
                              disabled={isDisabled}
                              onClick={() => openConfirm({ type: "status", user, newStatus: "banned" })}
                              title="Khóa tài khoản"
                              className="inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-destructive hover:text-destructive disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                            >
                              <Lock className="h-3 w-3" strokeWidth={2} />
                              Khóa
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isDisabled}
                              onClick={() => openConfirm({ type: "status", user, newStatus: "active" })}
                              title="Mở khóa tài khoản"
                              className="inline-flex items-center gap-1 border border-border px-2 py-1 font-mono text-[.6rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                            >
                              <Unlock className="h-3 w-3" strokeWidth={2} />
                              Mở khóa
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
            onClick={() => handlePageChange(pageParam - 1)}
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
            onClick={() => handlePageChange(pageParam + 1)}
            disabled={pageParam >= totalPages}
            className="inline-flex items-center gap-1 border border-border px-3 py-1.5 font-mono text-[.65rem] tracking-[.08em] uppercase transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            Sau
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      {/* Hộp xác nhận */}
      <ConfirmDialog
        dialogRef={dialogRef}
        title={confirmTitle}
        description={confirmDesc}
        confirmLabel={confirmLabel}
        onConfirm={() => {
          void handleConfirm();
        }}
        onCancel={closeDialog}
        isPending={actionInProgress !== null}
      />
    </div>
  );
}
