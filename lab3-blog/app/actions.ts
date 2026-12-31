"use server";

import { addPost, updatePost, deletePost, hasPost } from "@/lib/posts";
import { incrementPostStat } from "@/lib/stats";
import { addComment } from "@/lib/comments";
import { revalidatePath, updateTag } from "next/cache";
import { redirect, notFound } from "next/navigation";

export type CreateState = {
  ok: boolean;
  error: string;
};

export async function createPost(
  _prevState: CreateState,
  formData: FormData
): Promise<CreateState> {
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "技术");

  if (!title || !content) {
    return { ok: false, error: "标题和正文不能为空" };
  }

  await addPost({ title, content, category });

  revalidatePath("/");
  updateTag("posts");

  return { ok: true, error: "" };
}

export async function editPost(formData: FormData) {
  const slug = String(formData.get("slug") || "");
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  if (!title || !content) throw new Error("标题和正文不能为空");
  if (!await updatePost(slug, { title, content })) notFound();

  revalidatePath("/");
  revalidatePath(`/posts/${slug}`);
  updateTag("posts");

  redirect("/");
}

export async function removePost(formData: FormData) {
  const slug = String(formData.get("slug") || "");

  if (!await deletePost(slug)) notFound();
  updateTag("comments");
  updateTag("post-stats");

  revalidatePath("/");
  revalidatePath(`/posts/${slug}`);
  updateTag("posts");

  redirect("/");
}

export async function likePost(slug: string) {
  if (!await hasPost(slug)) notFound();
  const count = await incrementPostStat(slug, "likes");
  updateTag("post-stats");
  revalidatePath("/");
  revalidatePath(`/posts/${slug}`);
  return count;
}

export async function visitPost(slug: string) {
  if (!await hasPost(slug)) notFound();
  const count = await incrementPostStat(slug, "views");
  updateTag("post-stats");
  revalidatePath("/");
  revalidatePath(`/posts/${slug}`);
  return count;
}

export async function createComment(formData: FormData) {
  const slug = String(formData.get("slug") || "");
  const author = String(formData.get("author") || "").trim();
  const content = String(formData.get("content") || "").trim();

  if (!author || !content) return;
  if (!await hasPost(slug)) notFound();

  await addComment({ slug, author, content });
  updateTag("comments");
  revalidatePath(`/posts/${slug}`);
}
