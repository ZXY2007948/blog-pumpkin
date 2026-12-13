import { getAllPosts, getTagCounts } from "@/lib/posts";
import { guestbookStoreConfigured } from "@/lib/guestbook-store";
import type { SiteStats } from "@/lib/types";

/**
 * 统计页数据：文章 / 随笔来自 Supabase posts 表。
 * 留言数不在构建时读取（静态导出 + 地区网络限制都不可靠），
 * 由 MessageCounter 组件在浏览器里单独取。
 */
export async function getSiteStats(): Promise<SiteStats> {
  const [articles, essays, tagCounts] = await Promise.all([
    getAllPosts("article"),
    getAllPosts("essay"),
    getTagCounts(),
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
    messageCount: 0,
    totalTags: tagCounts.length,
    totalReadingMinutes,
    averageReadingMinutes: allPosts.length
      ? Math.round(totalReadingMinutes / allPosts.length)
      : 0,
    longestReadingMinutes: allPosts.reduce((max, post) => Math.max(max, post.readingTime), 0),
    tagCounts,
    monthlyCounts,
    guestbookAvailable: guestbookStoreConfigured,
  };
}
