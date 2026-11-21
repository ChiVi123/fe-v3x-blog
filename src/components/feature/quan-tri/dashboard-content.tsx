"use client";

import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "~/components/ui/skeleton";
import { getAdminStats } from "~/service/client/admin.service";
import type { AdminStats } from "~/types";

function formatNumber(value: number) {
  return value.toLocaleString("vi-VN");
}

export function DashboardContent() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    void reloadKey;
    let cancelled = false;
    getAdminStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Không tải được thống kê");
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setError(null);
    setReloadKey((k) => k + 1);
  }

  const cards = stats
    ? [
        {
          label: "Bài viết",
          total: stats.posts.total,
          details: [
            { label: "Đã xuất bản", value: stats.posts.published },
            { label: "Bản nháp", value: stats.posts.draft },
          ],
        },
        {
          label: "Người dùng",
          total: stats.users.total,
          details: [
            { label: "Quản trị viên", value: stats.users.admins },
            { label: "Bị khóa", value: stats.users.banned },
          ],
        },
        { label: "Chuyên mục", total: stats.categories.total, details: [] },
      ]
    : [];

  return (
    <div>
      <div className="border-b border-foreground pb-[1.3rem]">
        <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Quản trị</p>
        <h1
          className="mt-2 font-serif font-medium tracking-[-0.01em]"
          style={{ fontVariationSettings: '"opsz" 100', fontSize: "clamp(1.8rem,3.4vw,2.7rem)" }}
        >
          Tổng quan
        </h1>
      </div>

      {error ? (
        <div role="alert" className="mt-8 flex flex-col items-start gap-4 border border-border p-6">
          <p className="text-sm text-destructive">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex cursor-pointer items-center gap-2 border border-foreground px-4 py-2 font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
            Thử lại
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {!stats && ["posts", "users", "categories"].map((key) => <Skeleton key={key} className="h-40" />)}
          {cards.map((card, i) => (
            <section key={card.label} className="border border-border p-5">
              <p className="flex justify-between font-mono text-[.64rem] tracking-[.16em] uppercase text-muted-foreground">
                <span>{card.label}</span>
                <span className="text-son">({String(i + 1).padStart(2, "0")})</span>
              </p>
              <p
                className="mt-3 font-serif font-medium leading-none"
                style={{ fontVariationSettings: '"opsz" 144', fontSize: "clamp(2.4rem,4vw,3.4rem)" }}
              >
                {formatNumber(card.total)}
              </p>
              {card.details.length > 0 && (
                <dl className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
                  {card.details.map((d) => (
                    <div key={d.label} className="flex justify-between font-mono text-[.68rem] tracking-[.06em]">
                      <dt className="text-muted-foreground">{d.label}</dt>
                      <dd>{formatNumber(d.value)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
