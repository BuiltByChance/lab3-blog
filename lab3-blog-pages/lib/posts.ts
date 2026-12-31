import snapshot from "@/content/posts.json";

export type Post = {
  slug: string;
  title: string;
  content: string;
  category: string;
  publishedAt: string;
};

// 文章快照随源码提交。Server Component 在 next build 中读取它。
export function getPosts(): Post[] {
  return [...snapshot].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}

export function getPost(slug: string): Post | undefined {
  return snapshot.find(post => post.slug === slug);
}
