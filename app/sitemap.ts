import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { SITE } from "@/lib/site";

// 动态生成，后台新增文章后 sitemap 立即包含新链接。
export const dynamic = "force-dynamic";

/** 收录全部公开页面：静态页 + 所有文章与随笔详情。 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const [articles, essays] = await Promise.all([
    getAllPosts("article"),
    getAllPosts("essay"),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/articles`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/essays`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/honors`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/stats`, lastModified, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE.url}/about`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/guestbook`, lastModified, changeFrequency: "daily", priority: 0.7 },
  ];

  const postPages: MetadataRoute.Sitemap = [
    ...articles.map((post) => ({
      url: `${SITE.url}/articles/${post.slug}`,
      lastModified: post.date ? new Date(post.date) : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...essays.map((post) => ({
      url: `${SITE.url}/essays/${post.slug}`,
      lastModified: post.date ? new Date(post.date) : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [...staticPages, ...postPages];
}
