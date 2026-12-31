import type { PostsQuery } from "./types";

export function parsePostsQuery(params: { get(name: string): string | null }): PostsQuery {
  const page = Number(params.get("page"));
  const size = Number(params.get("size"));
  const sort = params.get("sort");

  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    size: Number.isSafeInteger(size) && size > 0 ? Math.min(size, 50) : 5,
    q: (params.get("q") ?? "").trim(),
    category: params.get("category")?.trim() || "全部",
    sort: sort === "likes" || sort === "views" ? sort : "publishedAt",
    order: params.get("order") === "asc" ? "asc" : "desc",
  };
}

export function postsSearchParams(query: PostsQuery, includeDefaults = false): URLSearchParams {
  const params = new URLSearchParams();
  if (includeDefaults || query.page !== 1) params.set("page", String(query.page));
  if (includeDefaults || query.size !== 5) params.set("size", String(query.size));
  if (query.q) params.set("q", query.q);
  if (query.category !== "全部") params.set("category", query.category);
  if (query.sort !== "publishedAt") params.set("sort", query.sort);
  if (query.order !== "desc") params.set("order", query.order);
  return params;
}
