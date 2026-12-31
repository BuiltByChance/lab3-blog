import type { Metadata } from "next";

export const metadata: Metadata = { title: "关于" };

export default function AboutPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">关于</h1>
      <p>这是一个用 Next.js 做的博客。</p>
      <p className="leading-relaxed">这是 SE3306 实验三的静态展示版，文章在构建时生成 HTML，经 GitHub Pages 公开访问。</p>
      <p className="text-sm text-gray-500">文章发布、编辑、删除、评论和数据库写入功能由独立的 lab3-blog 全栈项目实现。</p>
    </section>
  );
}
