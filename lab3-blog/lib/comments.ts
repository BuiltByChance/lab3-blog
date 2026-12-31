import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import type { Comment } from "./types";

export async function getComments(slug: string): Promise<Comment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("comments");
  return prisma.comment.findMany({ where: { slug }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
}

export async function addComment(draft: Omit<Comment, "id" | "createdAt">): Promise<Comment> {
  return prisma.comment.create({ data: { ...draft, createdAt: new Date().toISOString() } });
}

export async function deleteComments(slug: string): Promise<void> {
  await prisma.comment.deleteMany({ where: { slug } });
}
