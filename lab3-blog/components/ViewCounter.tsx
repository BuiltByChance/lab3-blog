"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { visitPost } from "@/app/actions";

export default function ViewCounter({ slug, initialCount }: { slug: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const recordedSlug = useRef<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const key = `viewed:${slug}`;
    if (recordedSlug.current === slug) return;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // 即使浏览器禁用会话存储，也能在当前组件实例内去重。
    }
    recordedSlug.current = slug;
    void visitPost(slug).then(next => {
      setCount(next);
      void queryClient.invalidateQueries({ queryKey: ["posts"], refetchType: "all" });
    }).catch(() => {
      // 请求可能已经写入数据库；保留本次会话标记，避免重试造成重复计数。
    });
  }, [slug, queryClient]);

  return <span>浏览 {Math.max(count, initialCount)}</span>;
}
