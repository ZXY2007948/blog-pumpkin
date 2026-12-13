import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { noStoreFetch } from "@/lib/supabase-fetch";

/**
 * Supabase 服务端管理员客户端（service_role）。
 *
 * 仅在本站服务端 API 路由中使用，用于写入 / 更新 / 删除 posts 表。
 * service_role 密钥权限极高，不能放进 NEXT_PUBLIC_ 前缀的变量，也不能出现在前端代码里。
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const supabaseAdminConfigured = Boolean(SUPABASE_URL && SERVICE_ROLE_KEY);

let client: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!supabaseAdminConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: noStoreFetch },
    });
  }
  return client;
}
