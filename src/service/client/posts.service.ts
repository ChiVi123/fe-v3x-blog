import type { PostQueryResult } from "~/types";
import { apiClient } from "./api-client";

/** Tìm bài đã xuất bản theo từ khóa (BE tự bỏ dấu, không phân biệt hoa thường). */
export function searchPosts(query: string, limit: number, signal?: AbortSignal): Promise<PostQueryResult> {
  const params = new URLSearchParams({ page: "1", limit: String(limit), query });
  return apiClient.get<PostQueryResult>(`/posts/all?${params.toString()}`, { signal });
}
