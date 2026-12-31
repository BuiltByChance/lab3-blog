# lab3-blog-pages

SE3306 实验三的 Next.js 静态展示版。文章快照来自本地全栈博客，构建时读取 `content/posts.json`，并通过 `generateStaticParams()` 生成所有文章详情路径。

## 本地构建

```powershell
pnpm install --frozen-lockfile
pnpm build
```

生成的 `out/` 包含可部署的静态 HTML、CSS、JS 资源。配置 `basePath: "/lab3-blog"` 与 `trailingSlash: true` 以适配项目型 GitHub Pages。

开发运行：`pnpm dev --hostname 127.0.0.1 --port 3002`，访问 `http://127.0.0.1:3002/lab3-blog/`。

全栈源码位于同级 `lab3-blog/` 项目，包含 Server Actions、评论及 Prisma + SQLite 持久化。GitHub Pages 发布目录仅含静态导出。
