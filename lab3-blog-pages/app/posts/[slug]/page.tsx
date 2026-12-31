import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/posts";

type PostPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? { title: post.title, description: post.content } : {};
}

export default async function PostPage({ params }: PostPageProps) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="space-y-4">
      <Link prefetch={false} href="/posts" className="text-sm text-blue-700 hover:underline">← 返回文章列表</Link>
      <section className="border-l-4 pl-4 space-y-4">
        <h1 className="text-2xl font-bold">{post.title}</h1>
        <p className="text-sm text-gray-500">{post.category} · {post.publishedAt}</p>
        <p className="whitespace-pre-wrap leading-relaxed">{post.content}</p>
      </section>
    </article>
  );
}
