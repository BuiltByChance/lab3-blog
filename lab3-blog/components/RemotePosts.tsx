"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import type { PostsPage, PostsQuery, SortKey } from "@/lib/types";
import { parsePostsQuery, postsSearchParams } from "@/lib/post-query";

const sortOptions: { key: SortKey; label: string }[] = [
  { key: "publishedAt", label: "时间" },
  { key: "likes", label: "点赞" },
  { key: "views", label: "浏览" },
];

export default function RemotePosts({ categories, initialQuery, initialResult }: {
  categories: string[];
  initialQuery: PostsQuery;
  initialResult: PostsPage;
}) {
  const query = parsePostsQuery(useSearchParams());
  const queryString = postsSearchParams(query, true).toString();
  const initialQueryString = postsSearchParams(initialQuery, true).toString();
  const { data, isPending, isError, refetch } = useQuery<PostsPage>({
    queryKey: ["posts", initialResult.revision, queryString],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/posts?${queryString}`, { signal });
      if (!response.ok) throw new Error("获取文章失败");
      return response.json();
    },
    initialData: queryString === initialQueryString ? initialResult : undefined,
    staleTime: 30_000,
    retry: 1,
  });

  function change(next: Partial<PostsQuery>) {
    const merged = { ...query, page: 1, ...next };
    const search = postsSearchParams(merged).toString();
    const url = search ? `/?${search}` : "/";
    if (`${location.pathname}${location.search}` !== url) window.history.pushState(null, "", url);
  }

  return (
    <section className="space-y-4" aria-label="文章列表">
      <h2 className="text-lg font-semibold">文章列表</h2>
      <form className="flex gap-2" onSubmit={event => {
        event.preventDefault();
        change({ q: String(new FormData(event.currentTarget).get("q") ?? "").trim() });
      }}>
        <input key={query.q} name="q" defaultValue={query.q} aria-label="搜索标题或正文" placeholder="搜索标题或正文" className="border rounded p-2 flex-1 min-w-0" />
        <button type="submit" className="bg-blue-600 text-white px-4 rounded cursor-pointer hover:bg-blue-700">搜索</button>
        {query.q && <button type="button" onClick={() => change({ q: "" })} className="border rounded px-3 cursor-pointer">清除</button>}
      </form>
      <div className="flex flex-wrap gap-2" aria-label="分类筛选">
        {categories.map(category => (
          <button key={category} type="button" onClick={() => change({ category })} aria-pressed={category === query.category}
            className={`border px-3 py-1 rounded cursor-pointer ${category === query.category ? "bg-blue-600 text-white" : ""}`}>
            {category}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 flex-wrap text-sm" aria-label="排序方式">
        <span className="text-gray-500">排序：</span>
        {sortOptions.map(option => (
          <button type="button" key={option.key} aria-label={`按${option.label}排序`} aria-pressed={query.sort === option.key}
            onClick={() => change({ sort: option.key })}
            className={`border rounded px-2 py-1 cursor-pointer ${query.sort === option.key ? "bg-blue-600 text-white" : ""}`}>
            {option.label}
          </button>
        ))}
        <button type="button" onClick={() => change({ order: query.order === "asc" ? "desc" : "asc" })} className="border rounded px-2 py-1 cursor-pointer">
          {query.order === "asc" ? "升序 ↑" : "降序 ↓"}
        </button>
      </div>

      {isPending ? (
        <p role="status" className="text-gray-500">正在加载文章……</p>
      ) : isError || !data ? (
        <div role="alert" className="space-y-2">
          <p className="text-red-600">获取文章失败，请重试。</p>
          <button type="button" onClick={() => void refetch()} className="border rounded px-3 py-1 cursor-pointer">重试</button>
        </div>
      ) : (
        <>
          {data.items.length === 0 ? <p>没有匹配的文章。</p> : (
            <ul className="space-y-2" aria-label="文章结果">
              {data.items.map(post => (
                <li key={post.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                  <Link href={`/posts/${post.slug}`} className="font-medium text-blue-700 hover:underline">{post.title}</Link>
                  <span className="text-sm text-gray-500">
                    {post.category} · {post.publishedAt} · 浏览 {post.views} · 赞 {post.likes} ·{" "}
                    <Link href={`/posts/${post.slug}/edit`} className="hover:underline" aria-label={`编辑${post.title}`}>编辑</Link>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <nav aria-label="文章分页" className="flex flex-wrap items-center gap-2 text-sm">
            <button type="button" disabled={data.page <= 1} onClick={() => change({ page: data.page - 1 })} className="border rounded px-2 py-1 cursor-pointer disabled:opacity-50">上一页</button>
            {Array.from({ length: data.totalPages }, (_, index) => index + 1).map(page => (
              <button key={page} type="button" onClick={() => change({ page })} aria-current={data.page === page ? "page" : undefined}
                className={`border rounded px-2 py-1 cursor-pointer ${data.page === page ? "bg-blue-600 text-white" : ""}`}>
                {page}
              </button>
            ))}
            <button type="button" disabled={data.page >= data.totalPages} onClick={() => change({ page: data.page + 1 })} className="border rounded px-2 py-1 cursor-pointer disabled:opacity-50">下一页</button>
            <span className="text-gray-500">共 {data.total} 篇 · 每页 {data.size} 篇 · 第 {data.page}/{data.totalPages} 页</span>
          </nav>
        </>
      )}
    </section>
  );
}
