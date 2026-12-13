# 南瓜派 · 个人博客

赵炫毅（南瓜派）的个人博客，冬日科技极简风格。基于 Next.js 14 App Router + TailwindCSS + Supabase，后台使用 NextAuth 账号密码登录。

## 快速开始

```bash
# 1. 安装依赖（Node.js >= 18.17，推荐 20 LTS）
npm install

# 2. 准备环境变量
copy .env.example .env.local   # 然后按说明填写

# 3. 本地启动
npm run dev
```

访问 <http://localhost:3000>。

## 内容存储

| 内容 | 存储 | 说明 |
| --- | --- | --- |
| 文章 / 随笔 | Supabase 表 `posts` | 匿名只读，后台登录后通过服务端接口写入 |
| 留言板 | Supabase 表 `guestbook_messages` | 访客匿名读取与提交 |
| 荣誉 / 歌单 / 关于我 | 源码 `lib/*.ts` | 写死在前端配置里，改动需重新部署 |

文章正文以 Markdown 编写，在页面渲染为 HTML，支持代码块、列表、引用、表格与侧边目录。

## 页面权限

| 页面 | 路径 | 权限 |
| --- | --- | --- |
| 首页 | `/` | 公开 |
| 荣誉 | `/honors` | 公开 |
| 文章 | `/articles` | 公开 |
| 随笔 | `/essays` | 公开 |
| 统计 | `/stats` | 公开 |
| 关于我 | `/about` | 公开 |
| 留言板 | `/guestbook` | 公开提交 |
| 后台管理 | `/admin` | 仅管理员（NextAuth 凭据登录） |

导航顺序固定为：首页、荣誉、文章、随笔、统计、关于我、留言板。

## 后台

- 入口：`/admin`，用环境变量 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 登录。
- 后台可新建、编辑、删除文章与随笔，支持存为草稿（草稿不公开）。
- 写库走本站服务端接口 `/api/admin/posts`，服务端用 `SUPABASE_SERVICE_ROLE_KEY` 操作；该密钥不进前端代码。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 匿名只读密钥（公开可读） |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务端写库密钥，仅服务端使用，勿提交仓库 |
| `NEXTAUTH_SECRET` | NextAuth 会话签名密钥（生产环境用随机长串） |
| `NEXTAUTH_URL` | 站点完整地址 |
| `ADMIN_USERNAME` | 后台管理员账号 |
| `ADMIN_PASSWORD` | 后台管理员密码 |

## 常用命令

```bash
npm run dev        # 本地开发
npm run typecheck  # TypeScript 类型检查
npm run lint       # ESLint
npm run build      # 生产构建
npm run start      # 启动生产构建
npm run import:posts   # 把本地 content 下的 Markdown 导入 posts 表
```

## 部署说明

本站已不再使用纯静态导出（`output: "export"`）。后台登录与服务端写库接口需要运行在 Next.js 服务端环境，部署到支持 Node 服务端的平台即可（Vercel / Netlify Functions / 自有服务器）。

读库页面均为动态渲染：后台新增 / 编辑 / 删除文章后，前台每次访问实时读取 Supabase，无需重新打包部署。

## 说明

- 仓库内 `public/audio` 的三首音频是脚本生成的冷色氛围占位音源，不含第三方版权音乐，可自由替换。
- 邮箱与站点链接在 `lib/site.ts` 中维护。
