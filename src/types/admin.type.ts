import type { Author, Image, PostRow } from "~/types/entities.type";
import type { PaginationQuery, QueryResult } from "~/types/query.type";

export type UserRole = "admin" | "user";
export type UserStatus = "active" | "banned";
export type PostStatus = "draft" | "published";

/** Một dòng trong GET /admin/users (có email/role/status, khác kiểu Author công khai). */
export type AdminUser = {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  bio: string | null;
  avatarId: string | null;
  createdAt: string;
  updatedAt: string | null;
  /** Đếm cả bản nháp. */
  postsCount: number;
};

/** Một dòng trong GET /admin/posts (gồm cả bản nháp, không có content). */
export type AdminPostRow = PostRow & {
  status: PostStatus;
  publishedAt: string | null;
};

/** GET /admin/stats */
export type AdminStats = {
  posts: { total: number; published: number; draft: number };
  users: { total: number; admins: number; banned: number };
  categories: { total: number };
};

export type AdminUserQuery = PaginationQuery<
  Pick<AdminUser, "id" | "username" | "email" | "createdAt" | "updatedAt">
> & {
  role?: UserRole;
  status?: UserStatus;
};

export type AdminPostQuery = PaginationQuery<Pick<PostRow, "title" | "createdAt" | "updatedAt" | "id">> & {
  status?: PostStatus;
  author?: string;
  category?: string;
};

export type AdminUserQueryResult = QueryResult<AdminUser>;
export type AdminPostQueryResult = QueryResult<AdminPostRow>;

/** Một dòng trong GET /categories (postsCount chỉ đếm bài đã xuất bản). */
export type CategoryRow = {
  id: string;
  name: string;
  postsCount: number;
};

/** Kết quả POST / PATCH /categories (không có postsCount). */
export type CategoryMutationResult = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string | null;
};
/** GET /posts/me/:id (có thumbnail và author công khai). */
export type ManagedPost = {
  id: string;
  title: string;
  slug: string;
  content: string;
  readingTime: number;
  status: PostStatus;
  publishedAt: string | null;
  categoryId: string;
  authorId: string;
  thumbnailId: string | null;
  createdAt: string;
  updatedAt: string | null;
  author: Author | null;
  thumbnail: (Image & { alt: string }) | null;
};

/** Kết quả POST / PATCH /posts (không kèm author, thumbnail). */
export type PostMutationResult = Omit<ManagedPost, "author" | "thumbnail">;

export type CreatePostInput = {
  title: string;
  content: string;
  categoryId: string;
  thumbnailId?: string | null;
};

export type UpdatePostInput = Partial<CreatePostInput>;

/** Kết quả POST /images. */
export type UploadedImage = {
  id: string;
  url: string;
  alt: string;
  metadata: { width: number; height: number; format: string; size: number };
};
