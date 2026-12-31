import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3">
      <p>页面不存在，回首页看看。</p>
      <Link href="/" className="text-blue-600 hover:underline">返回首页</Link>
    </div>
  );
}
