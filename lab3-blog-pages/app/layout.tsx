import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "我的博客", template: "%s · 我的博客" },
  description: "用 Next.js 做的博客静态展示版",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col">
        <nav className="p-4 border-b" aria-label="主导航">
          <div className="max-w-2xl mx-auto flex flex-wrap gap-5">
            <Link prefetch={false} href="/" className="hover:underline">首页</Link>
            <Link prefetch={false} href="/posts" className="hover:underline">文章列表</Link>
            <Link prefetch={false} href="/about" className="hover:underline">关于</Link>
          </div>
        </nav>
        <main className="max-w-2xl mx-auto w-full flex-1 p-4 sm:py-8">{children}</main>
        <footer className="text-center p-4 text-sm text-gray-500">© 2026 我的博客</footer>
      </body>
    </html>
  );
}
