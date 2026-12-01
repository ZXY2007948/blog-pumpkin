import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { estimateReadingTime, plainExcerpt } from "@/lib/utils";
import type { ContentKind, Post, PostMeta } from "@/lib/types";

/**
 * Markdown 数据源：
 * - 技术文章：content/articles/*.md
 * - 随笔：content/essays/*.md
 *
 * 文件名即 URL slug，例如 content/articles/sql-notes.md -> /articles/sql-notes
 * 支持 front-matter：title、tags、date、description、cover、draft。
 */

const CONTENT_DIRS: Record<ContentKind, string> = {
  article: "articles",
  essay: "essays",
};

function contentDirectory(kind: ContentKind): string {
  return path.join(process.cwd(), "content", CONTENT_DIRS[kind]);
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  const date = new Date(String(value ?? ""));
  // 无有效日期时使用稳定值，避免页面在构建与运行之间抖动。
  return Number.isNaN(date.getTime()) ? new Date("2026-01-01T00:00:00.000Z").toISOString() : date.toISOString();
}

function parsePost(
  source: string,
  slug: string,
  kind: ContentKind,
): { meta: PostMeta; content: string } {
  const parsed = matter(source);
  const data = parsed.data as Record<string, unknown>;
  const title = String(data.title ?? slug).trim();
  const description =
    String(data.description ?? "").trim() || plainExcerpt(parsed.content, 110);
  const rawContent = parsed.content.trim();

  return {
    meta: {
      slug,
      title,
      description,
      date: normalizeDate(data.date),
      tags: toStringArray(data.tags),
      kind,
      readingTime: estimateReadingTime(rawContent),
      cover: typeof data.cover === "string" && data.cover.trim() ? data.cover.trim() : undefined,
    },
    content: rawContent,
  };
}

async function listMarkdownFiles(kind: ContentKind): Promise<string[]> {
  const dir = contentDirectory(kind);
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return [];
    throw error;
  }
}

async function readPostFile(
  kind: ContentKind,
  fileName: string,
): Promise<{ meta: PostMeta; content: string; draft: boolean } | null> {
  const filePath = path.join(contentDirectory(kind), fileName);
  const source = await fs.readFile(filePath, "utf8");
  const slug = fileName.replace(/\.md$/, "");
  const parsed = parsePost(source, slug, kind);
  const frontmatter = matter(source).data as Record<string, unknown>;
  return { ...parsed, draft: frontmatter.draft === true };
}

/** 获取指定类型的全部文章元信息（默认过滤 draft: true）。 */
export async function getAllPosts(kind: ContentKind): Promise<PostMeta[]> {
  const files = await listMarkdownFiles(kind);
  const posts = await Promise.all(files.map((file) => readPostFile(kind, file)));
  return posts
    .filter((post): post is NonNullable<typeof post> => Boolean(post) && !post!.draft)
    .map((post) => post.meta)
    .sort((a, b) => {
      const timeDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      return timeDiff !== 0 ? timeDiff : a.title.localeCompare(b.title, "zh-CN");
    });
}

/** 根据 slug 读取完整 Markdown 源码；文件名做了路径穿越防护。 */
export async function getPost(kind: ContentKind, slug: string): Promise<Post | null> {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-_]*$/.test(slug)) return null;
  const fileName = `${slug}.md`;
  const files = await listMarkdownFiles(kind);
  if (!files.includes(fileName)) return null;

  const post = await readPostFile(kind, fileName);
  if (!post || post.draft) return null;
  return { ...post.meta, content: post.content };
}

/** 文章详情页上一篇 / 下一篇。排序：时间倒序。 */
export async function getAdjacentPosts(
  kind: ContentKind,
  slug: string,
): Promise<{ prev: PostMeta | null; next: PostMeta | null }> {
  const posts = await getAllPosts(kind);
  const index = posts.findIndex((post) => post.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
  };
}

/** 首页最新内容。 */
export async function getLatestPosts(kind: ContentKind, limit = 3): Promise<PostMeta[]> {
  return (await getAllPosts(kind)).slice(0, limit);
}

/** 标签云 / 统计页使用。 */
export async function getTagCounts(): Promise<Array<{ tag: string; count: number }>> {
  const [articles, essays] = await Promise.all([
    getAllPosts("article"),
    getAllPosts("essay"),
  ]);
  const counter = new Map<string, number>();
  [...articles, ...essays].forEach((post) => {
    post.tags.forEach((tag) => counter.set(tag, (counter.get(tag) ?? 0) + 1));
  });
  return Array.from(counter.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}
