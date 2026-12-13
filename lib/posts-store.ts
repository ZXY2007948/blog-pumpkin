import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { noStoreFetch } from "@/lib/supabase-fetch";
import type { ContentKind } from "@/lib/types";

/**
 * 文章 / 随笔公开读取（Supabase anon 客户端）。
 *
 * 只读已发布（draft = false）的内容；写入 / 更新 / 删除走服务端 admin 接口，不在此模块。
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const postsStoreConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export interface PostRow {
  id: string;
  slug: string;
  kind: ContentKind;
  title: string;
  description: string;
  tags: string[];
  post_date: string;
  cover: string | null;
  body: string;
  draft: boolean;
  created_at: string;
  updated_at: string;
}

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (!postsStoreConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: noStoreFetch },
    });
  }
  return client;
}

/** 按类型列出已发布文章，按发布日期倒序。 */
export async function listPostRows(kind?: ContentKind): Promise<PostRow[]> {
  const supabase = getClient();
  if (!supabase) return [];

  let query = supabase
    .from("posts")
    .select("*")
    .eq("draft", false);

  if (kind) query = query.eq("kind", kind);

  const { data, error } = await query.order("post_date", { ascending: false });
  if (error) {
    // 表尚未建好或网络异常时兜底为空列表，避免整页 500；错误在控制台可见。
    console.error("[posts-store] 文章列表读取失败：", error.message);
    return [];
  }

  return (data ?? []) as PostRow[];
}

/** 按 slug 取单篇已发布文章；不存在返回 null。 */
export async function getPostRow(kind: ContentKind, slug: string): Promise<PostRow | null> {
  const supabase = getClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("kind", kind)
    .eq("slug", slug)
    .eq("draft", false)
    .maybeSingle();

  if (error) {
    console.error("[posts-store] 单篇文章读取失败：", error.message);
    return null;
  }
  return (data as PostRow) ?? null;
}
