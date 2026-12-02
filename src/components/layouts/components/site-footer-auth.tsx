"use client";

import Link from "next/link";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";

export function SiteFooterAuth() {
  const { user, isLoading, logout } = useAuth();
  const toast = useToast();

  if (isLoading) {
    return (
      <div>
        <h4 className="font-mono font-medium text-[.62rem] tracking-[.18em] uppercase text-inverse-muted mb-4">
          Tài khoản
        </h4>
        <div className="space-y-2">
          <div className="h-4 w-20 bg-inverse-border/50 animate-pulse" />
          <div className="h-4 w-16 bg-inverse-border/50 animate-pulse" />
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div>
        <h4 className="font-mono font-medium text-[.62rem] tracking-[.18em] uppercase text-inverse-muted mb-4">
          Tài khoản
        </h4>
        <p className="py-[.28rem] text-[.92rem] text-inverse-muted leading-tight">
          Xin chào,{" "}
          <span className="text-inverse-foreground font-medium block truncate max-w-[16ch]">{user.username}</span>
        </p>
        <Link
          href={`/tac-gia/${user.id}`}
          className="block py-[.28rem] text-[.92rem] text-inverse-muted transition-[color_.25s] hover:text-son"
        >
          Hồ sơ của tôi
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logout();
            toast("Đã đăng xuất thành công.");
          }}
          className="block py-[.28rem] text-[.92rem] text-inverse-muted transition-[color_.25s] hover:text-son cursor-pointer text-left"
        >
          Đăng xuất
        </button>
      </div>
    );
  }

  return (
    <div>
      <h4 className="font-mono font-medium text-[.62rem] tracking-[.18em] uppercase text-inverse-muted mb-4">
        Tài khoản
      </h4>
      <Link
        href="/dang-nhap"
        className="block py-[.28rem] text-[.92rem] text-inverse-muted transition-[color_.25s] hover:text-son"
      >
        Đăng nhập
      </Link>
      <Link
        href="/dang-ky"
        className="block py-[.28rem] text-[.92rem] text-inverse-muted transition-[color_.25s] hover:text-son"
      >
        Đăng ký
      </Link>
    </div>
  );
}
