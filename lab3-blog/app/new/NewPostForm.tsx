"use client";

import { useActionState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createPost } from "../actions";

export default function NewPostForm({ categories }: { categories: string[] }) {
  const [state, formAction, isPending] = useActionState(createPost, { ok: false, error: "" });
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    if (state.ok) {
      void queryClient.invalidateQueries({ queryKey: ["posts"], refetchType: "all" });
      router.refresh();
    }
  }, [state, queryClient, router]);

  const options = categories.filter(category => category !== "全部");
  const availableCategories = options.length > 0 ? options : ["技术"];

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="post-title" className="block">标题</label>
        <input id="post-title" name="title" placeholder="标题" className="border p-2 block w-full rounded mt-1" />
      </div>
      <div>
        <label htmlFor="post-content" className="block">正文</label>
        <textarea id="post-content" name="content" placeholder="正文" rows={5} className="border p-2 block w-full rounded mt-1" />
      </div>
      <div>
        <label htmlFor="post-category" className="block">分类</label>
        <select id="post-category" name="category" defaultValue={availableCategories[0]} className="border p-2 block w-full rounded mt-1">
          {availableCategories.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
      </div>
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
      {state.ok && !isPending && (
        <p role="status" className="text-green-700">发布成功！<Link href="/" className="underline ml-2">返回首页</Link></p>
      )}
      <button type="submit" disabled={isPending} className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
        {isPending ? "发布中……" : "发布"}
      </button>
    </form>
  );
}
