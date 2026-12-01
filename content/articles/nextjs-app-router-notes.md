---
title: "Next.js App Router 学习笔记"
date: 2026-06-20
tags:
  - 前端开发
description: "记录搭建博客时对服务端组件、客户端组件和接口权限边界的理解。"
cover: "/covers/nextjs-app-router-notes.jpg"
---

从 Pages Router 转到 App Router，最先需要适应的不是目录名，而是“哪些代码在服务端运行，哪些会进入浏览器”。这篇是我搭这个博客时整理的边界笔记。

## 一、默认是服务端组件

在 `app` 目录里，组件默认是 Server Component。它可以直接读取文件、访问环境变量、使用数据库，但：

- 不能使用 `useState`、`useEffect`；
- 不能绑定事件；
- 不能访问 `window`；
- 传给 Client Component 的 props 必须可序列化。

```tsx
// app/articles/page.tsx
import { getAllPosts } from "@/lib/posts";

export default async function ArticlesPage() {
  const posts = await getAllPosts("article");

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug}>{post.title}</li>
      ))}
    </ul>
  );
}
```

服务端组件可以直接 `async/await`，不需要 `useEffect` 加载数据。

## 二、什么时候需要客户端组件

只有需要交互时才加 `"use client"`：表单、弹窗、轮播、播放器、状态切换。加在文件顶部后，该文件以及它导入的模块会进入客户端 bundle。

```tsx
"use client";

import { useState } from "react";

export function SearchBox({ onSearch }: { onSearch: (value: string) => void }) {
  const [value, setValue] = useState("");

  return (
    <input
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        onSearch(event.target.value);
      }}
      placeholder="搜索文章"
    />
  );
}
```

> 原则：尽量把 `"use client"` 推到叶子节点，不要把整个页面都变成客户端组件。

## 三、服务端页面 + 客户端筛选

博客文章列表需要搜索和标签筛选，但文章数据来自本地文件。做法是：

1. 服务端页面读取 Markdown，得到元信息；
2. 把元信息作为 props 传给客户端列表；
3. 客户端只负责筛选，不重新请求数据。

```tsx
// app/page.tsx
import ArticlesExplorer from "@/components/articles-explorer";
import { getAllPosts } from "@/lib/posts";

export default async function Page() {
  const posts = await getAllPosts("article");
  return <ArticlesExplorer posts={posts} />;
}
```

这种分层让首屏 HTML 有内容，同时保留交互能力。

## 四、Route Handler

需要写接口时，在 `app/api/**/route.ts` 中导出 `GET` / `POST` 等函数。

```ts
// app/api/guestbook/route.ts
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const body = await request.json();
  return NextResponse.json({ ok: true, content: body.content });
}
```

Route Handler 不经过 React 组件树，权限校验必须自己做，不能依赖页面上的登录判断。

## 五、动态路由参数

```tsx
// app/articles/[slug]/page.tsx
type Props = {
  params: { slug: string };
};

export default async function ArticlePage({ params }: Props) {
  const post = await getPost("article", params.slug);
  if (!post) notFound();
  // ...
}
```

Next.js 14 的 `params` 是同步对象；不同大版本之间可能有变化，升级时先看官方迁移说明。

## 六、metadata 与 SEO

静态 metadata 直接导出对象：

```ts
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "文章",
  description: "技术文章列表",
};
```

动态内容用 `generateMetadata`：

```ts
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost("article", params.slug);
  return {
    title: post?.title ?? "文章",
    description: post?.description,
    robots: { index: false, follow: false },
  };
}
```

受保护页面应设置 `robots: { index: false }`，不要被搜索引擎收录。

## 七、构建与部署

```shell
# 本地开发
npm run dev

# 类型检查
npx tsc --noEmit

# 生产构建
npm run build
```

如果构建时出现 `useSearchParams() should be wrapped in a suspense boundary`，通常是因为页面在静态生成阶段使用了需要请求上下文的 Hook。把相关组件包进 `<Suspense>`，或把页面标记为动态渲染。

在 Vercel 上，Serverless Function 默认只打包代码依赖。如果代码要读取 `content` 目录，需要通过 `outputFileTracingIncludes` 把文件纳入追踪：

```js
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      "/**/*": ["./content/**/*"],
    },
  },
};
```

## 八、几个容易踩的坑

### 客户端组件里读不到服务端环境变量

只有以 `NEXT_PUBLIC_` 开头的变量才会暴露给浏览器。Secret 只应留在服务端。

### 在 Server Component 上传函数

```tsx
// 错误：函数不能跨服务端 / 客户端边界序列化
<ClientButton onClick={() => console.log("hi")} />
```

事件处理函数必须在 Client Component 内部定义，或通过支持序列化的方式传递。

### 缓存与登录状态

带登录态的页面不要盲目静态化。使用 `getServerSession` 的页面通常需要动态渲染；否则可能把登录后的内容缓存给未登录用户。

## 九、小结

App Router 的核心不是“新 API”，而是明确的数据与执行边界：

- 服务端负责读取数据与鉴权；
- 客户端负责交互与局部状态；
- 接口层永远重新校验身份；
- 受保护内容不能依赖前端隐藏。

把这几条守住，博客的权限和性能都更容易做对。
