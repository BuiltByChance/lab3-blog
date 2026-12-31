"use client";

import Link from "next/link";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="space-y-3 border border-red-200 rounded p-4">
      <h1 className="text-xl font-bold">文章加载失败</h1>
      <p>加载失败，请重试。</p>
      <div className="flex items-center gap-3">
        <button type="button" onClick={retry} className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer">重试</button>
        <Link href="/" className="text-blue-600 hover:underline">返回首页</Link>
      </div>
    </div>
  );
}
