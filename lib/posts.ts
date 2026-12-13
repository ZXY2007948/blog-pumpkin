import { estimateReadingTime, plainExcerpt } from "@/lib/utils";
import { listPostRows, getPostRow, type PostRow } from "@/lib/posts-store";
import type { ContentKind, Post, PostMeta } from "@/lib/types";

/**
 * 文章 / 随笔数据源：Supabase posts 表。
 *
 * slug 即 URL，例如 sql-window-functions -> /articles/sql-window-functions。
 * 已发布内容（draft = false）才对外可见；草稿只在后台管理列表中出现。
 */

function toMeta(row: PostRow): PostMeta {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description.trim() || plainExcerpt(row.body, 110),
    date: row.post_date,
    tags: row.tags,
    kind: row.kind,
    readingTime: estimateReadingTime(row.body),
    cover: row.cover ?? undefined,
  };
}

function sortByDateDesc(a: PostMeta, b: PostMeta): number {
  const timeDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
  return timeDiff !== 0 ? timeDiff : a.title.localeCompare(b.title, "zh-CN");
}

/** 获取指定类型的全部已发布文章元信息。 */
export async function getAllPosts(kind: ContentKind): Promise<PostMeta[]> {
  const rows = await listPostRows(kind);
  return rows.map(toMeta).sort(sortByDateDesc);
}

/** 根据 slug 读取完整文章；文件名做了合法性校验。 */
export async function getPost(kind: ContentKind, slug: string): Promise<Post | null> {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-_]*$/.test(slug)) return null;
  const row = await getPostRow(kind, slug);
  if (!row) return null;
  return { ...toMeta(row), content: row.body };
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
