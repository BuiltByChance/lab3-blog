import Link from "next/link";
import type { Post } from "@/lib/posts";

export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="space-y-2" aria-label="文章列表">
      {posts.map(post => (
        <li key={post.slug} className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-3">
          <Link prefetch={false} href={`/posts/${post.slug}`} className="font-medium text-blue-700 hover:underline">{post.title}</Link>
          <span className="text-sm text-gray-500">{post.category} · {post.publishedAt}</span>
        </li>
      ))}
    </ul>
  );
}
