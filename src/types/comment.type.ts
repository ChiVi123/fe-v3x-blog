import type { Image } from "~/types/entities.type";

export type CommentAuthor = {
  id: string;
  username: string;
  avatar: (Image & { alt: string }) | null;
};

/** Một bình luận trong GET /comments (không lộ danh sách người đã like). */
export type CommentRow = {
  id: string;
  content: string;
  postId: string;
  likesCount: number;
  likedByMe: boolean;
  createdAt: string;
  updatedAt: string | null;
  author: CommentAuthor;
};

export type CommentQuery = {
  postId: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
};

export type CommentQueryResult = {
  data: CommentRow[];
  total: number;
};

/** Kết quả POST / DELETE /comments/:id/like. */
export type CommentLikeResult = {
  likesCount: number;
  likedByMe: boolean;
};
