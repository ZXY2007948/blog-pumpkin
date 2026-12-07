# 南瓜派 · 个人博客

赵炫毅（南瓜派）的个人博客，冬日科技极简风格。基于 Next.js App Router + TailwindCSS + NextAuth（GitHub OAuth）+ Vercel KV，可部署在 Vercel 免费平台。

## 快速开始

```bash
# 1. 安装依赖（Node.js >= 18.17，推荐 20 LTS）
npm install

# 2. 准备环境变量（二选一）
#    A. 交互式填写 GitHub OAuth 与 Vercel KV：
powershell -ExecutionPolicy Bypass -File .\配置环境.ps1
#    B. 手动复制模板后编辑：
copy .env.example .env.local

# 3. 启动
npm run dev
```

访问 <http://localhost:3000>。

## 页面权限

| 页面 | 路径 | 权限 |
| --- | --- | --- |
| 首页 | `/` | 公开 |
| 荣誉 | `/honors` | 公开 |
| 文章 | `/articles` | GitHub 登录 |
| 随笔 | `/essays` | GitHub 登录 |
| 统计 | `/stats` | 公开 |
| 关于我 | `/about` | 公开 |
| 留言板 | `/guestbook` | 公开提交，昵称 + 邮箱 + 留言 |

导航顺序固定为：首页、荣誉、文章、随笔、统计、关于我、留言板。

## 内容目录

```text
content/
├─ articles/   技术文章 Markdown，front-matter：title / tags / date / description
└─ essays/     随笔 Markdown，同样支持上述字段
```

文件名即 URL slug。新增内容无需改代码，重新构建部署即可。

## 文档

- [维护文档.md](./维护文档.md)：新增文章、随笔、证书、歌曲，修改文案。
- [部署配置文档.md](./部署配置文档.md)：GitHub OAuth、Vercel KV、本地运行、Vercel 上线。
- [create.ps1](./create.ps1)：Windows PowerShell 目录骨架脚本。
- [配置环境.ps1](./配置环境.ps1)：交互式生成 `.env.local`，自动生成 NextAuth 密钥。
- [全部源码.md](./全部源码.md)：按文件路径汇总的全部源码。

## 常用命令

```bash
npm run dev        # 本地开发
npm run typecheck  # TypeScript 类型检查
npm run lint       # ESLint
npm run build      # 生产构建
npm run start      # 启动生产构建
```

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `NEXTAUTH_SECRET` | NextAuth 会话签名密钥 |
| `NEXTAUTH_URL` | 站点完整地址 |
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret |
| `VERCEL_KV_REST_API_URL` | Vercel KV REST URL |
| `VERCEL_KV_REST_API_TOKEN` | Vercel KV REST Token |
| `NEXT_PUBLIC_SUPABASE_URL` | 留言板 Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 留言板 Supabase 匿名访问密钥 |

留言板使用 Supabase 公开表 `guestbook_messages` 长期保存；初始化 SQL 见项目根目录 `supabase-guestbook-setup.sql`。前端只使用 anon key，不存放 service_role 密钥。

## 说明

- 仓库内 `public/audio` 的三首音频是用脚本生成的冷色氛围占位音源，不含第三方版权音乐，可自由替换。
- 邮箱与 GitHub 链接默认是占位地址，请在 `lib/site.ts` 中替换。
