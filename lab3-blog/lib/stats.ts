import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import type { PostStats } from "./types";

export async function getAllPostStats(): Promise<Record<string, PostStats>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("post-stats");
  const rows = await prisma.post.findMany({ select: { slug: true, likes: true, views: true } });
  return Object.fromEntries(rows.map(({ slug, likes, views }) => [slug, { likes, views }]));
}

export async function getPostStats(slug: string): Promise<PostStats> {
  "use cache";
  cacheLife("minutes");
  cacheTag("post-stats");
  return await prisma.post.findUnique({ where: { slug }, select: { likes: true, views: true } }) ?? { likes: 0, views: 0 };
}

export async function incrementPostStat(slug: string, field: keyof PostStats): Promise<number> {
  const updated = await prisma.post.update({
    where: { slug },
    data: { [field]: { increment: 1 } },
    select: { likes: true, views: true },
  });
  return updated[field];
}

export async function deletePostStats(slug: string): Promise<void> {
  await prisma.post.updateMany({ where: { slug }, data: { likes: 0, views: 0 } });
}
