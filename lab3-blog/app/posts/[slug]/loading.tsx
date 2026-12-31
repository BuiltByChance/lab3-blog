export default function Loading() {
  return (
    <div role="status" className="space-y-4 py-4">
      <p className="text-gray-500">文章加载中……</p>
      <div aria-hidden="true" className="animate-pulse space-y-3">
        <div className="h-8 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-1/3 rounded bg-gray-200" />
        <div className="h-4 w-full rounded bg-gray-200" />
        <div className="h-4 w-4/5 rounded bg-gray-200" />
      </div>
    </div>
  );
}
