import Link from "next/link";
import PostList from "@/components/PostList";
import { getPosts } from "@/lib/posts";

export default function HomePage() {
  const posts = getPosts();
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">我的博客</h1>
        <p className="text-gray-500 text-sm">用 Next.js 制作的实验三博客 · GitHub Pages 静态展示版</p>
      </header>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">最新文章</h2>
        <PostList posts={posts.slice(0, 5)} />
        <Link prefetch={false} href="/posts" className="inline-block text-blue-700 hover:underline">查看全部 {posts.length} 篇文章 →</Link>
      </section>
    </div>
  );
}
