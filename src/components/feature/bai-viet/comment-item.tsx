"use client";

import { Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Image from "~/components/shared/image";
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
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { getCommentErrorMessage } from "~/lib/comment-error";
import { dateFormat, getAuthorInitials } from "~/lib/utils";
import type { CommentRow } from "~/types";

type CommentItemProps = {
  comment: CommentRow;
  postAuthorId: string;
  onToggleLike: (comment: CommentRow) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function CommentItem({ comment, postAuthorId, onToggleLike, onDelete }: CommentItemProps) {
  const { user } = useAuth();
  const toast = useToast();
  const [isLiking, setIsLiking] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { author } = comment;
  const canDelete = !!user && (user.id === author.id || user.role === "admin" || user.id === postAuthorId);

  async function handleLike() {
    if (!user) {
      toast("Vui lòng đăng nhập để thích bình luận.");
      return;
    }
    setIsLiking(true);
    try {
      await onToggleLike(comment);
    } catch (err) {
      toast(getCommentErrorMessage(err));
    } finally {
      setIsLiking(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await onDelete(comment.id);
      toast("Đã xóa bình luận.");
    } catch (err) {
      toast(getCommentErrorMessage(err, "Xóa bình luận thất bại"));
      setDeleteOpen(false);
      setIsDeleting(false);
    }
  }

  return (
    <li className="flex gap-4 border-t border-border py-5">
      {author.avatar ? (
        <Image
          src={author.avatar.url}
          alt={author.avatar.alt}
          width={80}
          height={80}
          className="shrink-0 size-10 object-cover"
          style={{ filter: "grayscale(1)" }}
        />
      ) : (
        <span className="shrink-0 grid size-10 place-items-center bg-foreground text-background font-serif font-[560] text-[.9rem] tracking-[.04em]">
          {getAuthorInitials(author.username) || author.username.slice(0, 2).toUpperCase()}
        </span>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Link href={`/tac-gia/${author.id}`} className="font-serif font-[560] transition-[color_.25s] hover:text-son">
            {author.username}
          </Link>
          <span className="font-mono text-[.62rem] tracking-[.08em] uppercase text-muted-foreground">
            {dateFormat(comment.createdAt, "long")}
          </span>
        </div>

        <p className="mt-2 whitespace-pre-wrap wrap-break-word text-[.95rem] leading-[1.7]">{comment.content}</p>

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={handleLike}
            disabled={isLiking}
            aria-pressed={comment.likedByMe}
            aria-label={comment.likedByMe ? "Bỏ thích bình luận" : "Thích bình luận"}
            className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[.64rem] tracking-[.08em] transition-colors disabled:opacity-50 cursor-pointer ${
              comment.likedByMe ? "border-son text-son" : "border-border text-muted-foreground hover:border-foreground"
            }`}
          >
            <Heart className="h-3 w-3" strokeWidth={2} fill={comment.likedByMe ? "currentColor" : "none"} />
            {comment.likesCount}
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 border border-border px-2 py-1 font-mono text-[.64rem] tracking-[.08em] uppercase text-muted-foreground transition-colors hover:border-destructive hover:text-destructive cursor-pointer"
            >
              <Trash2 className="h-3 w-3" strokeWidth={2} />
              Xóa
            </button>
          )}
        </div>
      </div>

      {canDelete && (
        <AlertDialog
          open={deleteOpen}
          onOpenChange={(open) => {
            if (!isDeleting) setDeleteOpen(open);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa bình luận này?</AlertDialogTitle>
              <AlertDialogDescription>Thao tác này không thể hoàn tác.</AlertDialogDescription>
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
                {isDeleting ? "Đang xóa…" : "Xóa bình luận"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </li>
  );
}
