import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * 静态站点留言存储。
 *
 * 这里只使用 Supabase 匿名访问密钥（anon key），不放入服务端密钥。
 * 表名：guestbook_messages
 * 环境变量：
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const guestbookStoreConfigured =
  Boolean(SUPABASE_URL) && Boolean(SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (!guestbookStoreConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export interface GuestbookRow {
  id: string;
  name: string;
  email: string;
  content: string;
  created_at: string;
}

export interface GuestbookDraftRow {
  name: string;
  email: string;
  content: string;
}

function normalizeRow(raw: Partial<GuestbookRow> | null): GuestbookRow | null {
  if (!raw || typeof raw !== "object") return null;
  const id = typeof raw.id === "string" ? raw.id : "";
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  const content = typeof raw.content === "string" ? raw.content.trim() : "";
  const createdAt =
    typeof raw.created_at === "string" && raw.created_at
      ? raw.created_at
      : new Date().toISOString();

  if (!id || !name || !content) return null;
  return { id, name, email, content, created_at: createdAt };
}

export async function fetchGuestbookMessages(): Promise<GuestbookRow[]> {
  const supabase = getClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("guestbook_messages")
    .select("id,name,email,content,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(error.message || "留言读取失败，请稍后再试。");
  }

  return (data ?? [])
    .map(normalizeRow)
    .filter((item): item is GuestbookRow => item !== null);
}

export async function submitGuestbookMessage(
  draft: GuestbookDraftRow,
): Promise<GuestbookRow> {
  const supabase = getClient();
  if (!supabase) {
    throw new Error("留言存储尚未配置，请先填写 Supabase 环境变量。");
  }

  const { data, error } = await supabase
    .from("guestbook_messages")
    .insert({
      name: draft.name,
      email: draft.email,
      content: draft.content,
    })
    .select("id,name,email,content,created_at")
    .single();

  if (error) {
    throw new Error(error.message || "留言发送失败，请稍后再试。");
  }

  const row = normalizeRow(data);
  if (!row) throw new Error("留言返回数据不完整，请稍后再试。");
  return row;
}
