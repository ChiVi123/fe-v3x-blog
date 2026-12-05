"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { getCommentErrorMessage } from "~/lib/comment-error";

const MAX_LENGTH = 2000;

export function CommentForm({ onSubmit }: { onSubmit: (content: string) => Promise<void> }) {
  const { user, isLoading } = useAuth();
  const toast = useToast();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) return null;

  if (!user) {
    return (
      <div className="border border-dashed border-border p-5 text-sm text-muted-foreground">
        <p className="mb-3">Đăng nhập để tham gia bình luận.</p>
        <Link
          href="/dang-nhap"
          className="inline-flex font-mono text-[.7rem] tracking-[.12em] uppercase px-[1.4rem] py-[.9rem] border border-foreground transition-[.3s] hover:bg-foreground hover:text-background"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = content.trim();
    if (value === "") {
      setError("Vui lòng nhập nội dung bình luận.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(value);
      setContent("");
      toast("Đã đăng bình luận.");
    } catch (err) {
      setError(getCommentErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <label htmlFor="comment-content" className="sr-only">
        Nội dung bình luận
      </label>
      <Textarea
        id="comment-content"
        rows={3}
        maxLength={MAX_LENGTH}
        placeholder="Viết bình luận của bạn…"
        value={content}
        disabled={isSubmitting}
        aria-invalid={!!error}
        onChange={(e) => setContent(e.target.value)}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[.64rem] tracking-[.08em] text-muted-foreground">
          {content.length} / {MAX_LENGTH}
        </span>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang đăng…" : "Đăng bình luận"}
        </Button>
      </div>
    </form>
  );
}
