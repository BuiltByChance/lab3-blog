import { cacheLife, cacheTag } from "next/cache";
import { mutateTable, readTable } from "./db";
import type { Comment } from "./types";

export async function getComments(slug: string): Promise<Comment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("comments");
  const rows = await readTable<Comment>("comments");
  return rows.filter(comment => comment.slug === slug).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function addComment(draft: Omit<Comment, "id" | "createdAt">): Promise<Comment> {
  const comment = { ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  return mutateTable<Comment, Comment>("comments", rows => {
    rows.push(comment);
    return comment;
  });
}

export async function deleteComments(slug: string): Promise<void> {
  await mutateTable<Comment, void>("comments", rows => {
    for (let index = rows.length - 1; index >= 0; index--) {
      if (rows[index].slug === slug) rows.splice(index, 1);
    }
  });
}
