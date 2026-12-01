import { kv, requireKv } from "@/lib/kv";
import type { GuestbookMessage, StoredGuestbookMessage } from "@/lib/types";

/**
 * 留言与点赞全部存储在 Vercel KV（Redis）：
 * - pumpkin:guestbook:messages          List，最新留言从左侧推入
 * - pumpkin:guestbook:likes             Hash，messageId -> 点赞数
 * - pumpkin:guestbook:liked:<authorId>  Set，某个用户点过赞的 messageId
 *
 * 只保留最近 200 条留言，免费额度足够个人博客使用。
 */
const MESSAGES_KEY = "pumpkin:guestbook:messages";
const LIKES_KEY = "pumpkin:guestbook:likes";
const MAX_MESSAGES = 200;

function likedSetKey(authorId: string): string {
  return `pumpkin:guestbook:liked:${authorId}`;
}

function normalizeStored(raw: unknown): StoredGuestbookMessage | null {
  let value = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<StoredGuestbookMessage>;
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

async function getStoredMessages(limit = MAX_MESSAGES): Promise<StoredGuestbookMessage[]> {
  if (!kv) return [];
  const raw = await kv.lrange<unknown[]>(MESSAGES_KEY, 0, limit - 1);
  return (raw ?? [])
    .map(normalizeStored)
    .filter((item): item is StoredGuestbookMessage => item !== null);
}

/** 留言列表（倒序）。未登录时调用方不应把返回值渲染给用户。 */
export async function getGuestbookMessages(
  viewerId?: string | null,
): Promise<GuestbookMessage[]> {
  if (!kv) return [];

  const [messages, rawLikes, rawLikedIds] = await Promise.all([
    getStoredMessages(),
    kv.hgetall<Record<string, number | string>>(LIKES_KEY),
    viewerId ? kv.smembers<string[]>(likedSetKey(viewerId)) : Promise.resolve([]),
  ]);

  const likes = rawLikes ?? {};
  const likedIds = new Set(rawLikedIds ?? []);

  return messages.map((message) => ({
    ...message,
    likes: Math.max(0, Number(likes[message.id] ?? 0)),
    likedByMe: likedIds.has(message.id),
  }));
}

export async function getGuestbookCount(): Promise<number> {
  if (!kv) return 0;
  try {
    return await kv.llen(MESSAGES_KEY);
  } catch {
    return 0;
  }
}

type Author = {
  id: string;
  login: string;
  name: string;
  avatar: string;
};

/** 新建留言；内容长度在 API 层校验。 */
export async function createGuestbookMessage(
  author: Author,
  content: string,
): Promise<GuestbookMessage> {
  const client = requireKv();
  const message: StoredGuestbookMessage = {
    id: crypto.randomUUID(),
    authorId: author.id,
    login: author.login,
    name: author.name,
    avatar: author.avatar,
    content,
    createdAt: new Date().toISOString(),
  };

  await client.lpush(MESSAGES_KEY, message);
  await client.ltrim(MESSAGES_KEY, 0, MAX_MESSAGES - 1);

  return { ...message, likes: 0, likedByMe: false };
}

/** 点赞 / 取消点赞，返回最新计数，供前端即时更新。 */
export async function toggleGuestbookLike(
  messageId: string,
  viewerId: string,
): Promise<{ likes: number; liked: boolean }> {
  const client = requireKv();
  const messages = await getStoredMessages();
  if (!messages.some((message) => message.id === messageId)) {
    throw new Error("MESSAGE_NOT_FOUND");
  }

  const memberKey = likedSetKey(viewerId);
  const alreadyLiked = Boolean(await client.sismember(memberKey, messageId));

  if (alreadyLiked) {
    await client.srem(memberKey, messageId);
    const next = Number(await client.hincrby(LIKES_KEY, messageId, -1));
    if (next < 0) {
      await client.hset(LIKES_KEY, { [messageId]: 0 });
      return { likes: 0, liked: false };
    }
    return { likes: next, liked: false };
  }

  await client.sadd(memberKey, messageId);
  const next = Number(await client.hincrby(LIKES_KEY, messageId, 1));
  return { likes: next, liked: true };
}
