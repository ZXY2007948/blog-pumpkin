/**
 * 服务端访问 Supabase 时使用的 fetch 包装。
 *
 * 1. cache: "no-store"：不沿用 Next.js 对服务端 fetch 的自动缓存，保证每次都实时读库。
 * 2. 有限重试：本机到 Supabase 偶发连接抖动（fetch failed / ECONNRESET / ETIMEDOUT）时，
 *    退避重试几次，避免一次网络波动就把整页或后台操作打挂；HTTP 4xx/5xx 不在此重试范围内。
 */

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const MAX_RETRIES = 3;
const BASE_DELAY = 400;

export async function noStoreFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const options: RequestInit = { ...init, cache: "no-store" };
  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    try {
      return await fetch(input, options);
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES - 1) {
        await sleep(BASE_DELAY * (attempt + 1));
      }
    }
  }

  throw lastError;
}
