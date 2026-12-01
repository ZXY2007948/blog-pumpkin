import { createClient } from "@vercel/kv";

/**
 * Vercel KV 客户端。
 *
 * 环境变量（二选一即可，本项目优先读取 VERCEL_KV_*）：
 * - VERCEL_KV_REST_API_URL / VERCEL_KV_REST_API_TOKEN
 * - KV_REST_API_URL / KV_REST_API_TOKEN（Vercel 市场集成自动注入）
 *
 * 未配置时不会在构建期报错，页面会降级为「存储未连接」提示；
 * 留言、点赞、评论接口会返回 503，防止误以为数据已持久化。
 */
const KV_URL =
  process.env.VERCEL_KV_REST_API_URL ||
  process.env.KV_REST_API_URL ||
  process.env.UPSTASH_REDIS_REST_URL ||
  "";

const KV_TOKEN =
  process.env.VERCEL_KV_REST_API_TOKEN ||
  process.env.KV_REST_API_TOKEN ||
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  "";

export const kv = KV_URL && KV_TOKEN ? createClient({ url: KV_URL, token: KV_TOKEN }) : null;

export const isKvConfigured = Boolean(kv);

export const KV_SETUP_HINT =
  "尚未连接 Vercel KV。请在 Vercel 项目 Storage 中创建 KV 数据库，或填写 VERCEL_KV_REST_API_URL / VERCEL_KV_REST_API_TOKEN。";

export function requireKv() {
  if (!kv) {
    throw new Error(KV_SETUP_HINT);
  }
  return kv;
}
