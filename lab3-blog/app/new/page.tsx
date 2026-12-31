import { Suspense } from "react";
import { getCategories } from "@/lib/posts";
import NewPostForm from "./NewPostForm";

export default async function NewPostPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">写文章</h1>
      <Suspense fallback={<p>加载表单中……</p>}>
        <NewPostForm categories={categories} />
      </Suspense>
    </div>
  );
}
