import type { UploadedImage } from "~/types";
import { apiClient } from "./api-client";

/** Tải ảnh lên (POST /images). Dùng chung cho ảnh đại diện bài viết và avatar hồ sơ. */
export function uploadImage(file: File, alt: string): Promise<UploadedImage> {
  const form = new FormData();
  form.append("file", file);
  form.append("alt", alt);
  return apiClient.post<UploadedImage>("/images", form);
}
