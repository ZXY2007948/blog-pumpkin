import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** 全站公开可读，仅屏蔽接口路径。 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
