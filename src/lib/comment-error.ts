import { ApiError } from "~/lib/api-error";

/** Chuyển lỗi từ API bình luận thành thông báo tiếng Việt. */
export function getCommentErrorMessage(err: unknown, fallback = "Thao tác thất bại"): string {
  if (err instanceof ApiError) {
    if (err.status === 400) return "Nội dung bình luận không hợp lệ (tối đa 2000 ký tự).";
    if (err.status === 401) return "Vui lòng đăng nhập để thực hiện thao tác này.";
    if (err.status === 403) return "Bạn không có quyền thực hiện thao tác này.";
    if (err.status === 404) return "Không tìm thấy bình luận hoặc bài viết.";
    if (err.status === 429) return "Bạn bình luận quá nhanh, vui lòng thử lại sau ít phút.";
  }
  return err instanceof Error ? err.message : fallback;
}
