"use client";

import { useState, useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { likePost } from "@/app/actions";

export default function PostLikeButton({ slug, initialCount }: { slug: string; initialCount: number }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const queryClient = useQueryClient();

  function handleClick() {
    if (liked || pending) return;
    setError("");
    startTransition(async () => {
      try {
        setCount(await likePost(slug));
        setLiked(true);
        void queryClient.invalidateQueries({ queryKey: ["posts"], refetchType: "all" });
      } catch {
        setError("点赞失败，请重试。");
      }
    });
  }

  return (
    <div>
      <button type="button" onClick={handleClick} disabled={liked || pending} aria-pressed={liked}
        className="border px-3 py-1 rounded cursor-pointer disabled:opacity-60">
        {liked ? "已点赞" : pending ? "点赞中……" : "点赞"} {Math.max(count, initialCount)}
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
