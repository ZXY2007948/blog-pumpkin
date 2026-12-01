import { kv, requireKv } from "@/lib/kv";
import type { ArticleComment } from "@/lib/types";

/**
 * 文章底部评论：按 slug 分组的 KV List。
 * 只有 GitHub 登录用户才能读写；评论数据不会进入公开统计。
 */
const COMMENT_LIMIT = 100;

function commentsKey(slug: string): string {
  return `pumpkin:article:comments:${slug}`;
}

function isValidSlug(slug: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9-_]*$/.test(slug);
}

function normalizeComment(raw: unknown): ArticleComment | null {
  let value = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<ArticleComment>;
  if (!item.id || !item.content || !item.createdAt) return null;
  return {
    id: String(item.id),
    authorId: String(item.authorId ?? ""),
    login: String(item.login ?? "github-user"),
    name: String(item.name ?? item.login ?? "GitHub 用户"),
    avatar: String(item.avatar ?? ""),
    content: String(item.content),
    createdAt: String(item.createdAt),
  };
}

export async function getArticleComments(slug: string): Promise<ArticleComment[]> {
  if (!kv || !isValidSlug(slug)) return [];
  const raw = await kv.lrange<unknown[]>(commentsKey(slug), 0, COMMENT_LIMIT - 1);
  return (raw ?? [])
    .map(normalizeComment)
    .filter((item): item is ArticleComment => item !== null);
}

export async function createArticleComment(
  slug: string,
  author: { id: string; login: string; name: string; avatar: string },
  content: string,
): Promise<ArticleComment> {
  if (!isValidSlug(slug)) throw new Error("INVALID_SLUG");
  const client = requireKv();

  const comment: ArticleComment = {
    id: crypto.randomUUID(),
    authorId: author.id,
    login: author.login,
    name: author.name,
    avatar: author.avatar,
    content,
    createdAt: new Date().toISOString(),
  };

  await client.lpush(commentsKey(slug), comment);
  await client.ltrim(commentsKey(slug), 0, COMMENT_LIMIT - 1);
  return comment;
}
