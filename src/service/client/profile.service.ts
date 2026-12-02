import type { Author, UpdateProfileInput } from "~/types";
import { apiClient } from "./api-client";

/** Sửa hồ sơ của chính mình. Ảnh đại diện phải tải lên trước (POST /images) rồi gửi `avatarId` vào đây. */
export function updateProfile(input: UpdateProfileInput): Promise<Author> {
  return apiClient.patch<Author>("/users/me", input);
}
