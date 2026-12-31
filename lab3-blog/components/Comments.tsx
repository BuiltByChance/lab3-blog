import { getComments } from "@/lib/comments";
import { createComment } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export default async function Comments({ slug }: { slug: string }) {
  const comments = await getComments(slug);
  return (
    <section className="space-y-4 border-t pt-4" aria-label="文章评论">
      <h2 className="text-lg font-semibold">评论（{comments.length}）</h2>
      {comments.length === 0 ? (
        <p className="text-sm text-gray-500">还没有评论，来写第一条。</p>
      ) : (
        <ul className="space-y-3" aria-label="评论列表">
          {comments.map(comment => (
            <li key={comment.id} className="border-b border-gray-200 pb-3">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <strong>{comment.author}</strong>
                <time dateTime={comment.createdAt} className="text-gray-500">{comment.createdAt.slice(0, 10)}</time>
              </div>
              <p className="whitespace-pre-wrap mt-1">{comment.content}</p>
            </li>
          ))}
        </ul>
      )}
      <form action={createComment} className="space-y-3">
        <input type="hidden" name="slug" value={slug} />
        <div>
          <label htmlFor="comment-author" className="block text-sm">昵称</label>
          <input id="comment-author" name="author" required placeholder="昵称" className="border p-2 w-full rounded mt-1" />
        </div>
        <div>
          <label htmlFor="comment-content" className="block text-sm">评论内容</label>
          <textarea id="comment-content" name="content" required placeholder="写点评论" rows={3} className="border p-2 w-full rounded mt-1" />
        </div>
        <SubmitButton pendingLabel="提交中……" className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700">提交评论</SubmitButton>
      </form>
    </section>
  );
}
