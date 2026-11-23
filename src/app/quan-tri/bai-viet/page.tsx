import type { Metadata } from "next";
import { Suspense } from "react";
import { PostsContent } from "~/components/feature/quan-tri/posts-content";
import { Skeleton } from "~/components/ui/skeleton";

export const metadata: Metadata = { title: "Bài viết" };

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5"] as const;

function PostsContentFallback() {
  return (
    <div>
      <div className="border-b border-foreground pb-[1.3rem]">
        <Skeleton className="h-3 w-20 mb-2" />
        <Skeleton className="h-9 w-48" />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="mt-6 flex flex-col gap-2">
        {SKELETON_ROWS.map((id) => (
          <Skeleton key={id} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function AdminPostsPage() {
  return (
    <Suspense fallback={<PostsContentFallback />}>
      <PostsContent />
    </Suspense>
  );
}
