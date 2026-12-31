import { PrismaClient } from "@prisma/client";
import { readFile } from "node:fs/promises";

const prisma = new PrismaClient();

const seedPosts = [
  { id: "1700000000001", slug: "hello", title: "我的第一篇博客", content: "从create-vite到create-next-app。", category: "技术", publishedAt: "2026-10-01" },
  { id: "1700000000002", slug: "fullstack", title: "全栈是什么感觉", content: "后厨直接端菜，传菜员少跑一半路。", category: "随笔", publishedAt: "2026-10-02" },
  { id: "1700000000003", slug: "rsc-notes", title: "RSC 学习笔记", content: "服务端组件省掉了多少浏览器JS。", category: "技术", publishedAt: "2026-09-28" },
  { id: "1700000000004", slug: "tailwind-notes", title: "Tailwind 上手记录", content: "原子类写多了，改样式反而更快。", category: "技术", publishedAt: "2026-09-20" },
  { id: "1700000000005", slug: "campus-life", title: "校园生活随笔", content: "图书馆的座位比食堂的饭难抢。", category: "生活", publishedAt: "2026-09-15" },
  { id: "1700000000006", slug: "study-plan", title: "这个学期的学习计划", content: "每周留两个晚上写代码。", category: "随笔", publishedAt: "2026-09-10" },
];

async function readTable(name, fallback = []) {
  try {
    const table = JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), "utf8"));
    if (!Array.isArray(table)) throw new Error(`${name}.json 必须是数组`);
    return table;
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

async function main() {
  const [posts, comments, likes, views] = await Promise.all([
    readTable("posts", seedPosts), readTable("comments"), readTable("likes"), readTable("views"),
  ]);
  const likesBySlug = new Map(likes.map(row => [row.slug, row.count]));
  const viewsBySlug = new Map(views.map(row => [row.slug, row.count]));

  // 重复执行时保留数据库内已存在的文章、统计和评论，避免覆盖后续编辑。
  await prisma.$transaction(async tx => {
    for (const post of posts) {
      await tx.post.upsert({
        where: { slug: post.slug },
        create: { ...post, likes: likesBySlug.get(post.slug) ?? 0, views: viewsBySlug.get(post.slug) ?? 0 },
        update: {},
      });
    }
    for (const comment of comments) {
      await tx.comment.upsert({ where: { id: comment.id }, create: comment, update: {} });
    }
  });
  console.log(`SQLite 数据准备完成：${await prisma.post.count()} 篇文章，${await prisma.comment.count()} 条评论`);
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
