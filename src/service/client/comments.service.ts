import type { CommentLikeResult, CommentQuery, CommentQueryResult, CommentRow } from "~/types";
import { apiClient } from "./api-client";

/** Công khai; nếu đã đăng nhập, apiClient tự gắn token nên BE tính thêm `likedByMe`. */
export function getComments(query: CommentQuery, signal?: AbortSignal): Promise<CommentQueryResult> {
  const params = new URLSearchParams({ postId: query.postId });
  if (query.page !== undefined) params.set("page", String(query.page));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.sortOrder) params.set("sortOrder", query.sortOrder);
  return apiClient.get<CommentQueryResult>(`/comments?${params.toString()}`, { signal });
}

export function createComment(postId: string, content: string): Promise<CommentRow> {
  return apiClient.post<CommentRow>("/comments", { postId, content });
}

export function deleteComment(id: string): Promise<void> {
  return apiClient.delete(`/comments/${id}`);
}

export function likeComment(id: string): Promise<CommentLikeResult> {
  return apiClient.post<CommentLikeResult>(`/comments/${id}/like`);
}

export function unlikeComment(id: string): Promise<CommentLikeResult> {
  return apiClient.delete<CommentLikeResult>(`/comments/${id}/like`);
}
