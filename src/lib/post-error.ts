import { ApiError } from "~/lib/api-error";

/** Chuyển lỗi từ API bài viết thành thông báo tiếng Việt. */
export function getPostErrorMessage(err: unknown, fallback = "Thao tác thất bại"): string {
  if (err instanceof ApiError) {
    if (err.code === "POST_NOT_PUBLISHABLE") return "Bài viết cần có ảnh đại diện trước khi xuất bản.";
    if (err.status === 409) return "Đã có bài viết khác dùng tiêu đề này — hãy đổi tiêu đề.";
    if (err.status === 403) return "Bạn không có quyền thực hiện thao tác này.";
    if (err.status === 404) return "Không tìm thấy bài viết.";
    if (err.status === 429) return "Thao tác quá nhanh, vui lòng thử lại sau ít phút.";
  }
  return err instanceof Error ? err.message : fallback;
}

/** Chuyển lỗi từ POST /images thành thông báo tiếng Việt. */
export function getImageErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 413) return "Ảnh lớn hơn 5 MB.";
    if (err.status === 415) return "Chỉ nhận ảnh JPEG, PNG hoặc WebP.";
  }
  return getPostErrorMessage(err, "Tải ảnh thất bại");
}
