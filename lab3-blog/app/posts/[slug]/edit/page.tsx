import { notFound } from "next/navigation";
import { getPost } from "@/lib/posts";
import { editPost } from "@/app/actions";
import SubmitButton from "@/components/SubmitButton";

export const instant = false;

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">编辑文章</h1>
      <form action={editPost} className="space-y-3">
        <input type="hidden" name="slug" value={post.slug} />
        <div>
          <label htmlFor="post-title" className="block">标题</label>
          <input id="post-title" name="title" defaultValue={post.title} required className="border p-2 block w-full rounded mt-1" />
        </div>
        <div>
          <label htmlFor="post-content" className="block">正文</label>
          <textarea id="post-content" name="content" defaultValue={post.content} required rows={5} className="border p-2 block w-full rounded mt-1" />
        </div>
        <SubmitButton pendingLabel="保存中……" className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700">保存修改</SubmitButton>
        <p className="text-sm text-gray-500">保存后会自动返回首页。</p>
      </form>
    </div>
  );
}
