import { Suspense } from "react";
import Comments from "@/components/Comments";
import { notFound } from "next/navigation";
import Link from "next/link";
import { removePost } from "@/app/actions";
import PostLikeButton from "@/components/PostLikeButton";
import ViewCounter from "@/components/ViewCounter";
import SubmitButton from "@/components/SubmitButton";
import { getPostStats } from "@/lib/stats";
import { getPost, getPosts } from "@/lib/posts";

export const instant = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(post => ({ slug: post.slug }));
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, stats] = await Promise.all([getPost(slug), getPostStats(slug)]);
  if (!post) notFound();

  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{post.title}</h1>
      <p className="text-sm text-gray-500">{post.category} · {post.publishedAt} · <ViewCounter key={slug} slug={slug} initialCount={stats.views} /></p>
      <p className="whitespace-pre-wrap">{post.content}</p>
      <div className="flex items-center gap-4">
        <PostLikeButton key={slug} slug={slug} initialCount={stats.likes} />
        <Link href={`/posts/${post.slug}/edit`} className="text-blue-600 hover:underline">编辑本文</Link>
        <form action={removePost}>
          <input type="hidden" name="slug" value={post.slug} />
          <SubmitButton pendingLabel="删除中……" className="text-red-600 cursor-pointer hover:underline">删除本文</SubmitButton>
        </form>
      </div>
      <Suspense fallback={<p role="status">评论加载中……</p>}>
        <Comments slug={slug} />
      </Suspense>
    </article>
  );
}
