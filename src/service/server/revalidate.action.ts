"use server";

import { updateTag } from "next/cache";

/** Gọi sau khi tạo/sửa/xóa chuyên mục (và, ở 4c, sau khi xuất bản/gỡ bài vì postsCount đổi). */
export async function revalidateCategories() {
  updateTag("categories");
}
