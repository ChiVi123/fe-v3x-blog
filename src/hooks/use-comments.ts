import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "~/hooks/use-auth";
import { getCommentErrorMessage } from "~/lib/comment-error";
import {
  createComment,
  deleteComment,
  getComments,
  likeComment,
  unlikeComment,
} from "~/service/client/comments.service";
import type { CommentRow } from "~/types";

const PAGE_SIZE = 10;

/**
 * Quản lý bình luận của một bài: tải trang đầu, "tải thêm", đăng, xóa, like.
 * Các hàm thao tác ném lỗi nếu thất bại; nơi gọi hiển thị bằng `getCommentErrorMessage`.
 */
export function useComments(postId: string) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id ?? null;

  const [comments, setComments] = useState<CommentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Đã tải tới trang nào (dùng cho "tải thêm").
  const pageRef = useRef(1);

  // Tải trang đầu khi đổi bài, đổi người dùng hoặc bấm thử lại. Chờ auth xong để likedByMe đúng.
  useEffect(() => {
    void reloadKey;
    void userId;
    if (isAuthLoading) return;

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    pageRef.current = 1;

    getComments({ postId, page: 1, limit: PAGE_SIZE }, controller.signal)
      .then(({ data, total }) => {
        setComments(data);
        setTotal(total);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(getCommentErrorMessage(err, "Không tải được bình luận"));
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [postId, userId, isAuthLoading, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const loadMore = useCallback(async () => {
    setIsLoadingMore(true);
    try {
      const next = pageRef.current + 1;
      const { data, total } = await getComments({ postId, page: next, limit: PAGE_SIZE });
      pageRef.current = next;
      // Lọc theo id: bình luận vừa đăng có thể làm trang kế lặp một dòng.
      setComments((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        return [...prev, ...data.filter((c) => !seen.has(c.id))];
      });
      setTotal(total);
    } finally {
      setIsLoadingMore(false);
    }
  }, [postId]);

  const add = useCallback(
    async (content: string) => {
      const created = await createComment(postId, content);
      setComments((prev) => [created, ...prev]);
      setTotal((t) => t + 1);
    },
    [postId],
  );

  const remove = useCallback(async (id: string) => {
    await deleteComment(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
    setTotal((t) => Math.max(0, t - 1));
  }, []);

  const toggleLike = useCallback(async (comment: CommentRow) => {
    const result = comment.likedByMe ? await unlikeComment(comment.id) : await likeComment(comment.id);
    setComments((prev) => prev.map((c) => (c.id === comment.id ? { ...c, ...result } : c)));
  }, []);

  return {
    comments,
    total,
    hasMore: comments.length < total,
    isLoading,
    isLoadingMore,
    error,
    reload,
    loadMore,
    add,
    remove,
    toggleLike,
  };
}
