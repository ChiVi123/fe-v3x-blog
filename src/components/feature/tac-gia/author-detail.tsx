"use client";

import { ArrowLeft, Lock, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PasswordChangeForm } from "~/components/feature/tac-gia/password-change-form";
import { ProfileEditForm } from "~/components/feature/tac-gia/profile-edit-form";
import Image from "~/components/shared/image";
import PostRow from "~/components/shared/post-row";
import { useAuth } from "~/hooks/use-auth";
import { useRevealOnScroll } from "~/hooks/use-reveal-on-scroll";
import { getAuthorInitials } from "~/lib/utils";
import type { Author, PostRow as PostRowType } from "~/types";

type Panel = "profile" | "password" | null;

const ownerButtonClass =
  "inline-flex items-center gap-2 border border-border px-3 py-[.4rem] font-mono text-[.66rem] tracking-[.12em] uppercase transition-[.25s] hover:border-foreground cursor-pointer";

export default function AuthorDetail({ author, list }: { author: Author; list: PostRowType[] }) {
  const { user } = useAuth();
  const [panel, setPanel] = useState<Panel>(null);

  const ini = getAuthorInitials(author.username);
  const shortName = author.username.split(" ").slice(-1)[0] ?? author.username;
  const avatar = author.avatar ?? null;
  const isOwner = user?.id === author.id;

  useRevealOnScroll(list.length);

  return (
    <div className="max-w-215 mx-auto px-5" style={{ padding: "clamp(2rem,5vw,3.2rem) 20px 7rem" }}>
      {/* Back */}
      <Link
        href="/bai-viet"
        className="inline-flex items-center gap-[.6rem] font-mono text-[.7rem] tracking-[.12em] uppercase px-[1.4rem] py-[.9rem] border border-foreground mb-[2.4rem] transition-[.3s] hover:bg-foreground hover:text-background"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
        Tất cả bài viết
      </Link>

      {/* Author header */}
      <header className="flex gap-[clamp(1.2rem,3vw,2rem)] items-start border-t border-foreground pt-[1.6rem] flex-wrap">
        {avatar ? (
          <Image
            src={avatar.url}
            alt={avatar.alt}
            width={192}
            height={192}
            className="shrink-0 size-24 object-cover"
            style={{ filter: "grayscale(1)" }}
          />
        ) : (
          <span
            className="shrink-0 grid place-items-center bg-foreground text-background font-serif font-[560] tracking-[.04em]"
            style={{
              width: 96,
              height: 96,
              fontSize: "2rem",
              fontVariationSettings: '"opsz" 100',
            }}
          >
            {ini}
          </span>
        )}
        <div>
          <p className="font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Tác giả — TẠP.</p>
          <h1
            className="font-serif leading-[1.05] tracking-[-0.015em] mt-2 mb-[.3rem]"
            style={{
              fontWeight: 480,
              fontVariationSettings: '"opsz" 144',
              fontSize: "clamp(2rem,5vw,3.2rem)",
            }}
          >
            {author.username}
          </h1>
          <p className="max-w-[52ch] leading-[1.75] text-muted-foreground mt-[.8rem] mb-[1.1rem] text-[1rem]">
            {author.bio}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-mono text-[.68rem] tracking-[.12em] uppercase text-son">{list.length} bài viết</p>
            {isOwner && panel === null && (
              <>
                <button type="button" onClick={() => setPanel("profile")} className={ownerButtonClass}>
                  <Pencil className="w-3 h-3" strokeWidth={2} />
                  Sửa hồ sơ
                </button>
                <button type="button" onClick={() => setPanel("password")} className={ownerButtonClass}>
                  <Lock className="w-3 h-3" strokeWidth={2} />
                  Đổi mật khẩu
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Form của chủ tài khoản */}
      {isOwner && panel === "profile" && (
        <ProfileEditForm key={author.id} author={author} onClose={() => setPanel(null)} />
      )}
      {isOwner && panel === "password" && <PasswordChangeForm onClose={() => setPanel(null)} />}

      {/* Posts by author */}
      <div className="flex justify-between items-baseline gap-4 border-b border-foreground pb-[1.1rem] mt-[3.4rem]">
        <h2
          className="font-serif font-medium tracking-[-0.01em]"
          style={{
            fontVariationSettings: '"opsz" 100',
            fontSize: "clamp(1.5rem,3vw,2.2rem)",
          }}
        >
          Bài viết của {shortName}
        </h2>
        <span className="font-mono text-[.66rem] tracking-[.12em] uppercase text-muted-foreground">
          {list.length} bài
        </span>
      </div>
      <div>
        {list.map((p, i) => (
          <PostRow key={p.id} post={p} index={i} />
        ))}
      </div>

      <style>{`
        @keyframes rise { from { opacity:0; transform:translateY(26px) } to { opacity:1; transform:none } }
        .reveal { opacity: 0; }
        .reveal.in { opacity: 1; animation: rise .9s cubic-bezier(.22,1,.36,1) both; }
      `}</style>
    </div>
  );
}
