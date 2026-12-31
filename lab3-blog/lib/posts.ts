import { cacheLife, cacheTag } from "next/cache";
import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import type { Post, PostsQuery, PostsPage, PostWithStats } from "./types";

const postFields = {
  id: true,
  slug: true,
  title: true,
  content: true,
  category: true,
  publishedAt: true,
} as const;

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return prisma.post.findMany({ select: postFields, orderBy: { id: "asc" } });
}

export async function getPost(slug: string): Promise<Post | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return await prisma.post.findUnique({ where: { slug }, select: postFields }) ?? undefined;
}

export async function getCategories(): Promise<string[]> {
  const all = await getPosts();
  return ["全部", ...new Set(all.map(post => post.category))];
}

export async function addPost(draft: Omit<Post, "id" | "slug" | "publishedAt">): Promise<Post> {
  const id = crypto.randomUUID();
  return prisma.post.create({
    data: { ...draft, id, slug: `post-${id}`, publishedAt: new Date().toISOString().slice(0, 10) },
    select: postFields,
  });
}

export async function updatePost(slug: string, patch: Pick<Post, "title" | "content">): Promise<Post | undefined> {
  try {
    return await prisma.post.update({ where: { slug }, data: patch, select: postFields });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return undefined;
    throw error;
  }
}

export async function deletePost(slug: string): Promise<boolean> {
  try {
    // 统计字段随文章删除，外键 onDelete: Cascade 同时清除关联评论。
    await prisma.post.delete({ where: { slug } });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return false;
    throw error;
  }
}

export async function hasPost(slug: string): Promise<boolean> {
  return (await prisma.post.findUnique({ where: { slug }, select: { id: true } })) !== null;
}

async function getPostsWithStats(): Promise<PostWithStats[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts", "post-stats");
  return prisma.post.findMany({ orderBy: { id: "asc" } });
}

export async function getPostsPage(query: PostsQuery): Promise<PostsPage> {
  const rows = await getPostsWithStats();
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
