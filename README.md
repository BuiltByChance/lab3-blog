# SE3306 实验三 · Next.js 博客站

本仓库包含 Next.js App Router、Server/Client Component、数据获取、ISR、Server Actions、搜索分页、评论以及 Prisma + SQLite 的实验源码与验收记录。任务八采用独立的 GitHub Pages 静态展示版。

## 在线展示与提交

- [GitHub Pages 静态博客](https://builtbychance.github.io/lab3-blog/)
- [实验源码仓库](https://github.com/BuiltByChance/lab3-blog)
- [GitHub Pages 发布记录](https://github.com/BuiltByChance/lab3-blog/actions/runs/52959142607)
- [静态发布分支](https://github.com/BuiltByChance/lab3-blog/tree/gh-pages)
- [实验报告](实验三-实验报告.md)
- [逐项实验记录与截图](实验三-实验记录.md)
- [AI 使用声明](AI%20使用声明.md)

上线验收已通过：主页、文章列表、关于页及七篇文章详情均为 HTTP 200，浏览器导航、直接刷新、静态资源及 JavaScript 测试正常。静态发布提交为 [b793b04](https://github.com/BuiltByChance/lab3-blog/commit/b793b046ac61b2a8e80304516141f7fb9d440264)。

## 项目目录

| 目录 | 内容 |
| --- | --- |
| [lab3-blog](lab3-blog) | 完整全栈项目，含 Server Actions、API、Prisma schema、迁移与种子脚本 |
| [lab3-blog-pages](lab3-blog-pages) | 独立 Next.js 静态展示版，含构建期文章快照、首页、文章列表、详情和关于页 |
| [screenshots](screenshots) | 按任务归档的实际运行截图 |
| [evidence/task10-json-source](evidence/task10-json-source) | 切换至 SQLite 之前的 JSON 持久化阶段源码证据 |

### 全栈项目本地运行

```powershell
cd lab3-blog
pnpm install --frozen-lockfile
'DATABASE_URL="file:./dev.db"' | Set-Content .env -Encoding utf8
pnpm exec prisma migrate deploy
pnpm exec prisma generate
pnpm exec prisma db seed
pnpm dev --hostname 127.0.0.1 --port 3000
```

访问 [本地全栈博客](http://127.0.0.1:3000/)；可使用 `pnpm exec prisma studio --hostname 127.0.0.1` 查看真实数据库。种子脚本在干净数据库初始化六篇文章，若本地存在 JSON 迁移快照则将其导入。用于本地验收的数据库、环境变量及 JSON 写入文件保留在实验工作目录，源码仓库包含可复现的 schema、迁移与 seed。

### 静态展示版构建

```powershell
cd lab3-blog-pages
pnpm install --frozen-lockfile
pnpm build
```

输出为 `out/`，使用 `output: "export"`、`basePath: "/lab3-blog"`、`trailingSlash: true`。文章读取在构建期完成，已生成所有快照文章详情路径。

两版功能边界在实验报告中说明。GitHub Pages 公开静态内容；Server Actions、评论写入、真实数据库统计与持久化在全栈项目中由本地服务器支持。
