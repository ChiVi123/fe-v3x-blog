import type { Metadata } from "next";
import { PostCreateContent } from "~/components/feature/quan-tri/post-create-content";

export const metadata: Metadata = { title: "Viết bài mới" };

export default function AdminNewPostPage() {
  return <PostCreateContent />;
}
