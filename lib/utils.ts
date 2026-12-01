/** 轻量 className 合并，避免为了一个函数引入额外依赖。 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** 统一使用东八区格式化，避免服务端与客户端渲染结果不一致。 */
const DATE_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function toDate(value: string | Date): Date {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

export function formatDate(value: string | Date): string {
  return DATE_FORMATTER.format(toDate(value)).replaceAll("/", ".");
}

export function formatDateTime(value: string | Date): string {
  return DATE_TIME_FORMATTER.format(toDate(value)).replaceAll("/", ".");
}

/** 用于 <time dateTime="..."> 的 ISO 日期。 */
export function toDateISO(value: string | Date): string {
  return toDate(value).toISOString();
}

/** 粗略估算中文阅读时长，至少 1 分钟。 */
export function estimateReadingTime(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_~\-|]/g, " ");
  const chineseCount = (plain.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (plain.match(/[A-Za-z0-9]+/g) || []).length;
  // 中文按 360 字/分钟，英文按 220 词/分钟粗略换算。
  return Math.max(1, Math.ceil(chineseCount / 360 + englishWords / 220));
}

/** 去掉 Markdown 标记后截取纯文本摘要。 */
export function plainExcerpt(markdown: string, length = 96): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_~`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plain.length > length ? `${plain.slice(0, length).trim()}……` : plain;
}

/** 生成安全的 GitHub 头像兜底地址（冷色系 SVG，不依赖第三方）。 */
export function fallbackAvatar(name: string): string {
  const letter = (name || "N").slice(0, 1).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12344f"/><stop offset="1" stop-color="#1d617f"/></linearGradient></defs><rect width="96" height="96" rx="48" fill="url(#g)"/><text x="48" y="57" font-family="Arial, sans-serif" font-size="36" fill="#c4eeff" text-anchor="middle">${letter}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/** 只允许站内相对路径，防止登录后开放重定向。 */
export function safeCallbackUrl(
  value: string | string[] | undefined,
  fallback = "/",
): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (raw.startsWith("/login") || raw.startsWith("/api/")) return fallback;
  return raw;
}
