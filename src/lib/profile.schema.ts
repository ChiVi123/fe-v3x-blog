import { z } from "zod";

/**
 * Profile form schema — mirrors backend UpdateProfileDto validation:
 * - username: 3–30 characters, alphanumeric + _ -
 * - bio: tối đa 500 ký tự (chuỗi rỗng được gửi lên thành null để xóa)
 * Avatar được xử lý riêng (tải ảnh lên trước, rồi gửi avatarId).
 */
export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username tối thiểu 3 ký tự")
    .max(30, "Username tối đa 30 ký tự")
    .regex(/^[a-zA-Z0-9_-]+$/, "Chỉ được dùng chữ, số, dấu gạch dưới (_) và gạch ngang (-)"),
  bio: z.string().trim().max(500, "Giới thiệu tối đa 500 ký tự"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
