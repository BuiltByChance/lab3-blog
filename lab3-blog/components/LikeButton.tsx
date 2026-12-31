"use client";

import { useState } from "react";

export default function LikeButton() {
  const [liked, setLiked] = useState(false);

  return (
    <button
      onClick={() => setLiked(prev => !prev)}
      aria-pressed={liked}
      className="border px-3 py-1 rounded"
    >
      {liked ? "已点赞" : "点赞"}
    </button>
  );
}
