import { ApiError } from "~/lib/api-error";

/** Chuyển lỗi từ PATCH /auth/password thành thông báo tiếng Việt. */
export function getPasswordErrorMessage(err: unknown, fallback = "Đổi mật khẩu thất bại"): string {
  if (err instanceof ApiError) {
    if (err.code === "INCORRECT_PASSWORD") return "Mật khẩu hiện tại không đúng.";
    if (err.status === 403) return "Tài khoản của bạn đang bị khóa.";
    if (err.status === 429) return "Thao tác quá nhanh, vui lòng thử lại sau ít phút.";
  }
  return err instanceof Error ? err.message : fallback;
}
