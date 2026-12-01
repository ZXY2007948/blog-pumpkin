import { getAllPosts, getTagCounts } from "@/lib/posts";
import { getGuestbookCount } from "@/lib/guestbook";
import { isKvConfigured } from "@/lib/kv";
import type { SiteStats } from "@/lib/types";

/**
 * 统计页数据：文章 / 随笔来自本地 Markdown，留言数来自 Vercel KV。
 * KV 不可用时留言数显示 0，并在页面上给出不打扰的提示。
 */
export async function getSiteStats(): Promise<SiteStats> {
  const [articles, essays, tagCounts, messageCount] = await Promise.all([
    getAllPosts("article"),
    getAllPosts("essay"),
    getTagCounts(),
    getGuestbookCount(),
  ]);

  const allPosts = [...articles, ...essays];
  const totalReadingMinutes = allPosts.reduce((sum, post) => sum + post.readingTime, 0);

  const monthMap = new Map<string, number>();
  allPosts.forEach((post) => {
    const month = new Date(post.date).toISOString().slice(0, 7);
    monthMap.set(month, (monthMap.get(month) ?? 0) + 1);
  });

  const monthlyCounts = Array.from(monthMap.entries())
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-8);

  return {
    articleCount: articles.length,
    essayCount: essays.length,
    messageCount,
    totalTags: tagCounts.length,
    totalReadingMinutes,
    averageReadingMinutes: allPosts.length
      ? Math.round(totalReadingMinutes / allPosts.length)
      : 0,
    tagCounts,
    monthlyCounts,
    kvAvailable: isKvConfigured,
  };
}
