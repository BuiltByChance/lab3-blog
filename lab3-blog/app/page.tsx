import { Suspense } from "react";
import LikeButton from "@/components/LikeButton";
import RemotePosts from "@/components/RemotePosts";
import { getCategories, getPostsPage } from "@/lib/posts";
import { parsePostsQuery } from "@/lib/post-query";

export const instant = false;

export default async function HomePage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") params.set(name, value);
    else if (Array.isArray(value) && value[0] !== undefined) params.set(name, value[0]);
  }
  const query = parsePostsQuery(params);
  const [initialResult, categories] = await Promise.all([getPostsPage(query), getCategories()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-4">我的博客</h1>
        <LikeButton />
      </div>
      <Suspense fallback={<p role="status">正在加载文章列表……</p>}>
        <RemotePosts initialQuery={query} initialResult={initialResult} categories={categories} />
      </Suspense>
    </div>
  );
}
