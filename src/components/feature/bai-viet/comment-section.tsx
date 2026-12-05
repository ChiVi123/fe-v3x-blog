"use client";

import { RefreshCw } from "lucide-react";
import { CommentForm } from "~/components/feature/bai-viet/comment-form";
import { CommentItem } from "~/components/feature/bai-viet/comment-item";
import { Skeleton } from "~/components/ui/skeleton";
import { useComments } from "~/hooks/use-comments";
import { useToast } from "~/hooks/use-toast";
import { getCommentErrorMessage } from "~/lib/comment-error";

const SKELETON_KEYS = ["comment-skeleton-1", "comment-skeleton-2", "comment-skeleton-3"] as const;

export function CommentSection({ postId, postAuthorId }: { postId: string; postAuthorId: string }) {
  const toast = useToast();
  const { comments, total, hasMore, isLoading, isLoadingMore, error, reload, loadMore, add, remove, toggleLike } =
    useComments(postId);

  async function handleLoadMore() {
    try {
      await loadMore();
    } catch (err) {
      toast(getCommentErrorMessage(err, "Không tải thêm được bình luận"));
    }
  }

  return (
    <section className="mt-[3.4rem] border-t border-foreground pt-[1.6rem]" aria-label="Bình luận">
      <p className="font-mono text-[.64rem] tracking-[.18em] uppercase text-son mb-[1.1rem]">
        Bình luận {!isLoading && !error && `(${total})`}
      </p>

      <CommentForm onSubmit={add} />

      <div className="mt-8">
        {error && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border p-6">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="inline-flex cursor-pointer items-center gap-2 border border-foreground px-4 py-2 font-mono text-[.7rem] tracking-[.12em] uppercase transition-[.3s] hover:bg-foreground hover:text-background"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
              Thử lại
            </button>
          </div>
        )}

        {isLoading && !error && (
          <div className="flex flex-col gap-4">
            {SKELETON_KEYS.map((key) => (
              <Skeleton key={key} className="h-20 w-full" />
            ))}
          </div>
        )}

        {!isLoading && !error && comments.length === 0 && (
          <p className="border-t border-border py-8 text-center font-mono text-[.68rem] tracking-[.12em] uppercase text-muted-foreground">
            Chưa có bình luận nào — hãy là người đầu tiên.
          </p>
        )}

        {!isLoading && !error && comments.length > 0 && (
          <ul>
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                postAuthorId={postAuthorId}
                onToggleLike={toggleLike}
                onDelete={remove}
              />
            ))}
          </ul>
        )}

        {!isLoading && !error && hasMore && (
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="flex w-full cursor-pointer items-center justify-center border-t border-border py-5 font-mono text-[.7rem] tracking-[.13em] uppercase transition-[.3s] hover:bg-foreground hover:text-background disabled:opacity-50"
          >
            {isLoadingMore ? "Đang tải…" : `Xem thêm (còn ${total - comments.length})`}
          </button>
        )}
      </div>
    </section>
  );
}
