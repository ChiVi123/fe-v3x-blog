import { z } from "zod";

/**
 * Login form schema — mirrors backend LoginRequest validation:
 * - email: valid email format
 * - password: 6–255 characters
 */
export const loginSchema = z.object({
  email: z.email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu ít nhất 6 ký tự").max(255, "Mật khẩu tối đa 255 ký tự"),
});

/**
 * Register form schema — mirrors backend PublicRegisterRequest validation:
 * - email: valid email format
 * - password: 6–255 characters
 * - username: 3–30 characters, alphanumeric + _ -
 * - confirmPassword: client-only field, not sent to server
 */
export const registerSchema = loginSchema
  .extend({
    username: z
      .string()
      .min(3, "Username tối thiểu 3 ký tự")
      .max(30, "Username tối đa 30 ký tự")
      .regex(/^[a-zA-Z0-9_-]+$/, "Chỉ được dùng chữ, số, dấu gạch dưới (_) và gạch ngang (-)"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

/**
 * Change password form schema — mirrors backend ChangePasswordRequest validation:
 * - currentPassword: bắt buộc (BE chỉ kiểm tra đúng hay sai)
 * - newPassword: 6–255 characters
 * - confirmPassword: client-only field, not sent to server
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại").max(255, "Mật khẩu tối đa 255 ký tự"),
    newPassword: z.string().min(6, "Mật khẩu mới ít nhất 6 ký tự").max(255, "Mật khẩu tối đa 255 ký tự"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu mới"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "Mật khẩu mới phải khác mật khẩu hiện tại",
    path: ["newPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
