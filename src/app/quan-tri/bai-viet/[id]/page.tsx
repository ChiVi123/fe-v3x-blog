import type { Metadata } from "next";
import { Suspense } from "react";
import { PostEditContent } from "~/components/feature/quan-tri/post-edit-content";
import { Skeleton } from "~/components/ui/skeleton";

export const metadata: Metadata = { title: "Sửa bài viết" };

function PostEditFallback() {
  return (
    <div className="max-w-3xl">
      <div className="border-b border-foreground pb-[1.3rem]">
        <Skeleton className="mb-2 h-3 w-20" />
        <Skeleton className="h-9 w-64" />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

async function PostEditLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostEditContent id={id} />;
}

export default function AdminEditPostPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PostEditFallback />}>
      <PostEditLoader params={params} />
    </Suspense>
  );
}
