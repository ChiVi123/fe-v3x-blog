import type {
  AdminPostQuery,
  AdminPostQueryResult,
  AdminStats,
  AdminUser,
  AdminUserQuery,
  AdminUserQueryResult,
  CategoryMutationResult,
  CategoryRow,
  CreatePostInput,
  ManagedPost,
  PostMutationResult,
  PostStatus,
  UpdatePostInput,
  UploadedImage,
  UserRole,
  UserStatus,
} from "~/types";
import { apiClient } from "./api-client";

export function getAdminStats(): Promise<AdminStats> {
  return apiClient.get<AdminStats>("/admin/stats");
}

export function getAdminUsers(query: AdminUserQuery): Promise<AdminUserQueryResult> {
  const params = new URLSearchParams();
  if (query.query) params.set("query", query.query);
  if (query.role) params.set("role", query.role);
  if (query.status) params.set("status", query.status);
  if (query.page !== undefined && query.page !== null) params.set("page", String(query.page));
  if (query.limit !== undefined && query.limit !== null) params.set("limit", String(query.limit));
  if (query.sortBy) params.set("sortBy", String(query.sortBy));
  if (query.sortOrder) params.set("sortOrder", query.sortOrder);
  const qs = params.toString();
  return apiClient.get<AdminUserQueryResult>(`/admin/users${qs ? `?${qs}` : ""}`);
}

/** Kết quả PATCH không có postsCount — caller phải giữ lại giá trị cũ. */
export function updateAdminUserRole(id: string, role: UserRole): Promise<Omit<AdminUser, "postsCount">> {
  return apiClient.patch<Omit<AdminUser, "postsCount">>(`/admin/users/${id}/role`, { role });
}

/** Kết quả PATCH không có postsCount — caller phải giữ lại giá trị cũ. */
export function updateAdminUserStatus(id: string, status: UserStatus): Promise<Omit<AdminUser, "postsCount">> {
  return apiClient.patch<Omit<AdminUser, "postsCount">>(`/admin/users/${id}/status`, { status });
}

export async function getCategories(): Promise<CategoryRow[]> {
  const res = await apiClient.get<{ data: CategoryRow[] }>("/categories");
  return res.data;
}

export function createCategory(name: string): Promise<CategoryMutationResult> {
  return apiClient.post<CategoryMutationResult>("/categories", { name });
}

export function renameCategory(id: string, name: string): Promise<CategoryMutationResult> {
  return apiClient.patch<CategoryMutationResult>(`/categories/${id}`, { name });
}

export function deleteCategory(id: string): Promise<void> {
  return apiClient.delete(`/categories/${id}`);
}

export function getAdminPosts(query: AdminPostQuery): Promise<AdminPostQueryResult> {
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.author) params.set("author", query.author);
  if (query.category) params.set("category", query.category);
  if (query.page !== undefined && query.page !== null) params.set("page", String(query.page));
  if (query.limit !== undefined && query.limit !== null) params.set("limit", String(query.limit));
  if (query.sortBy) params.set("sortBy", String(query.sortBy));
  if (query.sortOrder) params.set("sortOrder", query.sortOrder);
  const qs = params.toString();
  return apiClient.get<AdminPostQueryResult>(`/admin/posts${qs ? `?${qs}` : ""}`);
}

export function getMyPost(id: string): Promise<ManagedPost> {
  return apiClient.get<ManagedPost>(`/posts/me/${id}`);
}

export function createPost(input: CreatePostInput): Promise<PostMutationResult> {
  return apiClient.post<PostMutationResult>("/posts", input);
}

export function updatePost(id: string, input: UpdatePostInput): Promise<PostMutationResult> {
  return apiClient.patch<PostMutationResult>(`/posts/${id}`, input);
}

export function changePostStatus(id: string, status: PostStatus): Promise<PostMutationResult> {
  return apiClient.patch<PostMutationResult>(`/posts/${id}/status`, { status });
}

export function deletePost(id: string): Promise<void> {
  return apiClient.delete(`/posts/${id}`);
}

export function uploadImage(file: File, alt: string): Promise<UploadedImage> {
  const form = new FormData();
  form.append("file", file);
  form.append("alt", alt);
  return apiClient.post<UploadedImage>("/images", form);
}
