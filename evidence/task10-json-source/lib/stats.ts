import { cacheLife, cacheTag } from "next/cache";
import { mutateTable, readTable } from "./db";
import type { PostStats } from "./types";

type CountRow = { slug: string; count: number };

export async function getAllPostStats(): Promise<Record<string, PostStats>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("post-stats");
  const [likes, views] = await Promise.all([
    readTable<CountRow>("likes"), readTable<CountRow>("views"),
  ]);
  const stats: Record<string, PostStats> = {};
  for (const row of likes) stats[row.slug] = { likes: row.count, views: 0 };
  for (const row of views) stats[row.slug] = { likes: stats[row.slug]?.likes ?? 0, views: row.count };
  return stats;
}

export async function getPostStats(slug: string): Promise<PostStats> {
  const all = await getAllPostStats();
  return all[slug] ?? { likes: 0, views: 0 };
}

export async function incrementPostStat(slug: string, field: keyof PostStats): Promise<number> {
  return mutateTable<CountRow, number>(field, rows => {
    const row = rows.find(item => item.slug === slug);
    if (row) return ++row.count;
    rows.push({ slug, count: 1 });
    return 1;
  });
}

export async function deletePostStats(slug: string): Promise<void> {
  await Promise.all((["likes", "views"] as const).map(table => mutateTable<CountRow, void>(table, rows => {
    const index = rows.findIndex(row => row.slug === slug);
    if (index >= 0) rows.splice(index, 1);
  })));
}
