import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** 只收录公开页面；受保护内容不进入搜索引擎索引。 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/honors`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/stats`, lastModified, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE.url}/about`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
