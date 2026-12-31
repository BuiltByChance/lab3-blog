import { cacheLife, cacheTag } from "next/cache";
import { createHash } from "node:crypto";
import type { Post, PostsQuery, PostsPage, PostWithStats } from "./types";
import { deletePostStats, getAllPostStats } from "./stats";
import { deleteComments } from "./comments";

const seedPosts: Post[] = [
  { id: "1700000000001", slug: "hello", title: "我的第一篇博客", content: "从create-vite到create-next-app。", category: "技术", publishedAt: "2026-10-01" },
  { id: "1700000000002", slug: "fullstack", title: "全栈是什么感觉", content: "后厨直接端菜，传菜员少跑一半路。", category: "随笔", publishedAt: "2026-10-02" },
  { id: "1700000000003", slug: "rsc-notes", title: "RSC 学习笔记", content: "服务端组件省掉了多少浏览器JS。", category: "技术", publishedAt: "2026-09-28" },
  { id: "1700000000004", slug: "tailwind-notes", title: "Tailwind 上手记录", content: "原子类写多了，改样式反而更快。", category: "技术", publishedAt: "2026-09-20" },
  { id: "1700000000005", slug: "campus-life", title: "校园生活随笔", content: "图书馆的座位比食堂的饭难抢。", category: "生活", publishedAt: "2026-09-15" },
  { id: "1700000000006", slug: "study-plan", title: "这个学期的学习计划", content: "每周留两个晚上写代码。", category: "随笔", publishedAt: "2026-09-10" },
];

// 同一服务器进程内，页面和 Route Handler 共用一份内存数据。
const globalForPosts = globalThis as typeof globalThis & { __lab3Posts?: Post[] };
const posts = globalForPosts.__lab3Posts ?? (globalForPosts.__lab3Posts = seedPosts);

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return posts.map(post => ({ ...post }));
}

export async function getPost(slug: string): Promise<Post | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  const post = posts.find(post => post.slug === slug);
  return post ? { ...post } : undefined;
}

export async function getCategories(): Promise<string[]> {
  const all = await getPosts();
  return ["全部", ...new Set(all.map(post => post.category))];
}

export async function addPost(draft: Omit<Post, "id" | "slug" | "publishedAt">) {
  const id = crypto.randomUUID();
  const post: Post = {
    ...draft,
    id,
    slug: `post-${id}`,
    publishedAt: new Date().toISOString().slice(0, 10),
  };

  posts.unshift(post);
  return post;
}

export async function updatePost(slug: string, patch: Pick<Post, "title" | "content">) {
  const index = posts.findIndex(p => p.slug === slug);
  if (index < 0) return undefined;

  posts[index] = { ...posts[index], ...patch };
  return posts[index];
}

export async function deletePost(slug: string) {
  const index = posts.findIndex(p => p.slug === slug);
  if (index < 0) return false;

  posts.splice(index, 1);
  await Promise.all([deletePostStats(slug), deleteComments(slug)]);
  return true;
}

export async function hasPost(slug: string): Promise<boolean> {
  return posts.some(post => post.slug === slug);
}

export async function getPostsPage(query: PostsQuery): Promise<PostsPage> {
  const [all, stats] = await Promise.all([getPosts(), getAllPostStats()]);
  const rows: PostWithStats[] = all.map(post => ({
    ...post,
    likes: stats[post.slug]?.likes ?? 0,
    views: stats[post.slug]?.views ?? 0,
  }));
  // 版本涵盖全部文章和统计数据，写操作后旧客户端查询不会覆盖新结果。
  const revision = createHash("sha256").update(JSON.stringify(rows)).digest("hex");
  const keyword = query.q.toLocaleLowerCase();
  const filtered = rows.filter(post => (
    (query.category === "全部" || post.category === query.category) &&
    (!keyword || post.title.toLocaleLowerCase().includes(keyword) || post.content.toLocaleLowerCase().includes(keyword))
  ));

  const direction = query.order === "asc" ? 1 : -1;
  filtered.sort((a, b) => {
    const primary = query.sort === "publishedAt"
      ? a.publishedAt.localeCompare(b.publishedAt)
      : a[query.sort] - b[query.sort];
    return direction * (primary || a.publishedAt.localeCompare(b.publishedAt) || a.id.localeCompare(b.id));
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / query.size));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.size;
  return { items: filtered.slice(start, start + query.size), total, page, size: query.size, totalPages, revision };
}
