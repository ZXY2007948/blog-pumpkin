import type { Metadata, Viewport } from "next";
import Providers from "@/components/providers";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import BackToTop from "@/components/back-to-top";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "南瓜派",
    "赵炫毅",
    "大数据",
    "Web开发",
    "计算机网络",
    "个人博客",
  ],
  authors: [{ name: SITE.realName }],
  creator: SITE.realName,
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: SITE.url,
    siteName: `${SITE.name}的博客`,
    title: SITE.title,
    description: SITE.description,
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: SITE.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: ["/og.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050c16" },
    { media: "(prefers-color-scheme: light)", color: "#edf3f8" },
  ],
};

/**
 * 在页面绘制前恢复主题，避免浅色用户看到深色闪屏。
 * 未保存过选择时默认深色。
 */
const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem("pumpkin-theme");
    var root = document.documentElement;
    if (saved === "light") root.classList.remove("dark");
    else root.classList.add("dark");
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>

        <a
          href="#main-content"
          className="sr-only z-[100] rounded-full bg-[color:var(--surface-strong)] px-4 py-2 text-sm text-[color:var(--text)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          跳到主要内容
        </a>

        <Providers>
          <SiteHeader />
          <main id="main-content" className="relative z-10 min-h-screen">
            {children}
          </main>
          <SiteFooter />
          <BackToTop />
        </Providers>
      </body>
    </html>
  );
}
