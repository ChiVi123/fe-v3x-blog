"use client";

import { cn } from "cn";
import { ArrowLeft, FileText, LayoutDashboard, LogOut, Tags, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";

const NAV = [
  { href: "/quan-tri", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/quan-tri/bai-viet", label: "Bài viết", icon: FileText, exact: false },
  { href: "/quan-tri/chuyen-muc", label: "Chuyên mục", icon: Tags, exact: false },
  { href: "/quan-tri/nguoi-dung", label: "Người dùng", icon: Users, exact: false },
] as const;

function linkClass(active: boolean) {
  return cn(
    "flex items-center gap-2.5 px-3 py-2.5 font-mono text-[.68rem] tracking-[.14em] uppercase whitespace-nowrap transition-colors",
    active
      ? "bg-sidebar-accent text-sidebar-foreground"
      : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground",
  );
}

export function CmsSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const toast = useToast();

  async function handleLogout() {
    await logout();
    toast("Đã đăng xuất thành công.");
  }

  const items = NAV.map((item) => {
    const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
    return { ...item, active };
  });

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="border-b border-sidebar-border px-5 py-5">
          <Link
            href="/quan-tri"
            className="font-serif text-[1.5rem] font-[620] tracking-[-0.02em]"
            style={{ fontVariationSettings: '"opsz" 60' }}
          >
            TẠP<span className="text-son">.</span>
          </Link>
          <p className="mt-1 font-mono text-[.6rem] tracking-[.18em] uppercase text-sidebar-foreground/60">Quản trị</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3" aria-label="Điều hướng quản trị">
          {items.map(({ href, label, icon: Icon, active }) => (
            <Link key={href} href={href} className={linkClass(active)} aria-current={active ? "page" : undefined}>
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-1 border-t border-sidebar-border p-3">
          <p className="truncate px-3 pb-2 font-mono text-[.62rem] tracking-widest text-sidebar-foreground/60">
            {user?.username}
          </p>
          <Link href="/" className={linkClass(false)}>
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            Về trang web
          </Link>
          <button type="button" onClick={handleLogout} className={cn(linkClass(false), "w-full cursor-pointer")}>
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Mobile */}
      <header className="bg-sidebar text-sidebar-foreground md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link
            href="/quan-tri"
            className="font-serif text-[1.3rem] font-[620] tracking-[-0.02em]"
            style={{ fontVariationSettings: '"opsz" 60' }}
          >
            TẠP<span className="text-son">.</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/" aria-label="Về trang web" className="grid h-9 w-9 place-items-center">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Đăng xuất"
              className="grid h-9 w-9 cursor-pointer place-items-center"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>
        <nav
          className="flex gap-1 overflow-x-auto border-t border-sidebar-border px-2 py-2"
          aria-label="Điều hướng quản trị"
        >
          {items.map(({ href, label, icon: Icon, active }) => (
            <Link key={href} href={href} className={linkClass(active)} aria-current={active ? "page" : undefined}>
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              {label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
