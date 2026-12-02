import { ApiError } from "~/lib/api-error";

/** Chuyển lỗi từ PATCH /users/me thành thông báo tiếng Việt. */
export function getProfileErrorMessage(err: unknown, fallback = "Lưu hồ sơ thất bại"): string {
  if (err instanceof ApiError) {
    if (err.status === 409) return "Username này đã có người dùng — hãy chọn tên khác.";
    if (err.status === 404) return "Không tìm thấy ảnh đã tải lên — hãy chọn ảnh lại.";
    if (err.status === 403) return "Tài khoản của bạn đang bị khóa.";
    if (err.status === 429) return "Thao tác quá nhanh, vui lòng thử lại sau ít phút.";
  }
  return err instanceof Error ? err.message : fallback;
}
