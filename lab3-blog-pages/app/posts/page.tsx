import type { Metadata } from "next";
import PostList from "@/components/PostList";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "文章列表" };

export default function PostsPage() {
  const posts = getPosts();
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">文章列表</h1>
      <p className="text-sm text-gray-500">共 {posts.length} 篇文章</p>
      <PostList posts={posts} />
    </section>
  );
}
