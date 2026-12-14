"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/theme-toggle";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { NAV_ITEMS } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * 全站固定导航。
 * 顺序由 lib/site.ts 中的 NAV_ITEMS 决定：
 * 首页 / 荣誉 / 文章 / 随笔 / 统计 / 关于我 / 留言板
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50" data-scrolled={scrolled}>
      <div className="container-page">
        <div className="flex h-[68px] items-center justify-between gap-4">
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/admin"
              className="group flex items-center"
              aria-label="后台管理"
              title="后台管理"
            >
              <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-ice-300/20 bg-ice-400/[0.08] shadow-glow transition-transform duration-300 group-hover:-rotate-6">
                <img
                  src="/avatar.jpg"
                  alt="南瓜派头像"
                  className="h-full w-full object-cover"
                />
              </span>
            </Link>
            <Link href="/" className="leading-tight" aria-label="南瓜派个人博客首页">
              <span className="leading-tight">
                <span className="block text-[15px] font-semibold tracking-wide text-[color:var(--text)]">
                  南瓜派
                </span>
                <span className="block text-[8px] font-medium uppercase tracking-[0.24em] text-muted">
                  Pumpkin&apos;s Blog
                </span>
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                data-active={isActive(item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="icon-btn lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "关闭导航菜单" : "打开导航菜单"}
            >
              {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* 移动端菜单：同一套导航顺序，自动收起 */}
      <div
        id="mobile-navigation"
        className={cn(
          "mobile-menu overflow-hidden transition-all duration-300 lg:hidden",
          open
            ? "visible max-h-[560px] opacity-100"
            : "invisible max-h-0 border-transparent opacity-0",
        )}
      >
        <nav className="container-page flex flex-col gap-1 py-4" aria-label="移动端主导航">
          {NAV_ITEMS.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-3 text-sm transition-colors",
                isActive(item.href)
                  ? "bg-[color:var(--accent-soft)] font-medium text-[color:var(--text)]"
                  : "text-[color:var(--text-muted)] hover:bg-[color:var(--accent-soft)] hover:text-[color:var(--text)]",
              )}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              <span className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-muted">
                  0{index + 1}
                </span>
                {item.label}
              </span>
            </Link>
          ))}

          <div className="my-2 divider-line" />
        </nav>
      </div>
    </header>
  );
}
