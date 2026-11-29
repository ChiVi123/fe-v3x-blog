import { z } from "zod";

/**
 * Post form schema — mirrors backend CreatePostDto validation:
 * - title: 5–255 characters
 * - content: 20–50000 characters
 * - categoryId: required (UUID chosen from the category list)
 * Thumbnail is handled separately (upload first, then send thumbnailId).
 */
export const postSchema = z.object({
  title: z.string().trim().min(5, "Tiêu đề tối thiểu 5 ký tự").max(255, "Tiêu đề tối đa 255 ký tự"),
  content: z.string().trim().min(20, "Nội dung tối thiểu 20 ký tự").max(50000, "Nội dung tối đa 50.000 ký tự"),
  categoryId: z.string().min(1, "Vui lòng chọn chuyên mục"),
});

export type PostFormValues = z.infer<typeof postSchema>;
