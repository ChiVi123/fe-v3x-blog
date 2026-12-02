"use client";

import { Bookmark, ChevronDown, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "~/components/ui/skeleton";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { getAuthorInitials } from "~/lib/utils";

export function SiteHeaderAuth() {
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  // Close dropdown on click outside or on Escape
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="w-8.5 h-8.5 border border-border md:hidden" />
        <Skeleton className="hidden md:block w-28 h-8 rounded-none border border-border" />
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <>
        <Link
          href="/dang-nhap"
          className="md:hidden w-8.5 h-8.5 grid place-items-center border border-border transition-[border-color_.25s] hover:border-foreground"
          aria-label="Đăng nhập"
        >
          <User className="w-4 h-4" strokeWidth={1.8} />
        </Link>

        <Link
          className="hidden md:inline-flex font-mono text-[.68rem] tracking-widest uppercase text-muted-foreground transition-[color_.25s] hover:text-son py-[.4rem]"
          href="/dang-nhap"
        >
          Đăng nhập
        </Link>

        <Link
          className="hidden md:inline-flex font-mono text-[.68rem] tracking-widest uppercase bg-foreground text-background px-[1.1rem] py-[.62rem] transition-[background_.25s] hover:bg-son hover:text-white"
          href="/dang-ky"
        >
          Đăng ký
        </Link>
      </>
    );
  }

  // Logged in
  const initials = getAuthorInitials(user.username) || user.username.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    toast("Đã đăng xuất thành công.");
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger: Desktop pill */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="hidden md:inline-flex items-center gap-2 border border-border bg-background px-2.5 py-1 transition-[border-color_.25s] hover:border-foreground cursor-pointer"
        aria-expanded={menuOpen}
        aria-label="Menu tài khoản"
      >
        <span className="w-6 h-6 flex items-center justify-center bg-foreground text-background font-serif font-bold text-[.72rem] select-none">
          {initials}
        </span>
        <span className="font-mono text-[.7rem] tracking-wider uppercase font-medium max-w-[14ch] truncate">
          {user.username}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
            menuOpen ? "rotate-180" : ""
          }`}
          strokeWidth={1.8}
        />
      </button>

      {/* Trigger: Mobile icon button */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="md:hidden w-8.5 h-8.5 grid place-items-center border border-foreground bg-foreground text-background font-serif font-bold text-xs select-none cursor-pointer"
        aria-expanded={menuOpen}
        aria-label="Menu tài khoản"
      >
        {initials}
      </button>

      {/* Dropdown Menu */}
      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 border border-border bg-background p-3 shadow-lg transition-all animate-in fade-in-0 zoom-in-95"
        >
          {/* User Details */}
          <div className="pb-3 border-b border-border">
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="w-7 h-7 flex items-center justify-center bg-foreground text-background font-serif font-bold text-sm shrink-0">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="font-serif font-semibold text-sm leading-tight truncate">{user.username}</p>
                <p className="font-mono text-[.64rem] tracking-wider uppercase text-son">{user.role}</p>
              </div>
            </div>
            <p className="font-mono text-[.66rem] text-muted-foreground truncate" title={user.email}>
              {user.email}
            </p>
          </div>

          {/* Links & Actions */}
          <div className="pt-2 flex flex-col gap-1">
            <Link
              href={`/tac-gia/${user.id}`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-2 py-1.5 font-mono text-[.68rem] tracking-wider uppercase text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Hồ sơ của tôi</span>
            </Link>
            <Link
              href="/da-luu"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-2 py-1.5 font-mono text-[.68rem] tracking-wider uppercase text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Bài đã lưu</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-2 py-1.5 font-mono text-[.68rem] tracking-wider uppercase text-destructive hover:bg-destructive/10 transition-colors w-full text-left cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
