import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">页面不存在</h1>
      <p>页面不存在，回首页看看。</p>
      <Link prefetch={false} href="/" className="text-blue-700 hover:underline">返回首页</Link>
    </div>
  );
}
