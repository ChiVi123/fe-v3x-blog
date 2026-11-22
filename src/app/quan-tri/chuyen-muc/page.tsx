import type { Metadata } from "next";
import { CategoriesContent } from "~/components/feature/quan-tri/categories-content";

export const metadata: Metadata = { title: "Chuyên mục" };

export default function AdminCategoriesPage() {
  return <CategoriesContent />;
}
