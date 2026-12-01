"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/theme-toggle";
import {
  CloseIcon,
  GithubIcon,
  LockIcon,
  LogoutIcon,
  MenuIcon,
} from "@/components/ui/icons";
import { NAV_ITEMS } from "@/lib/site";
import { cn, fallbackAvatar } from "@/lib/utils";

/**
 * 全站固定导航。
 * 顺序由 lib/site.ts 中的 NAV_ITEMS 决定：
 * 首页 / 荣誉 / 文章 / 随笔 / 统计 / 关于我 / 留言板
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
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

  const user = session?.user;
  const displayName = user?.name || user?.login || "GitHub 用户";

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50" data-scrolled={scrolled}>
      <div className="container-page">
        <div className="flex h-[68px] items-center justify-between gap-4">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="南瓜派个人博客首页"
          >
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-ice-300/20 bg-ice-400/[0.08] shadow-glow transition-transform duration-300 group-hover:-rotate-6">
              <img
                src="/avatar.jpg"
                alt="南瓜派头像"
                className="h-full w-full object-cover"
              />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-semibold tracking-wide text-[color:var(--text)]">
                南瓜派
              </span>
              <span className="block text-[8px] font-medium uppercase tracking-[0.24em] text-muted">
                Pumpkin&apos;s Blog
              </span>
            </span>
          </Link>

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

            {status === "loading" ? (
              <span
                className="hidden h-9 w-24 animate-pulse rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] lg:block"
                aria-label="正在读取登录状态"
              />
            ) : user ? (
              <div className="hidden items-center gap-1.5 lg:flex">
                <Link
                  href="/guestbook"
                  className="flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] py-1 pl-1 pr-3 transition-colors hover:border-[color:var(--border-strong)]"
                  title={`已登录：${displayName}`}
                >
                  <span className="avatar-ring block">
                    {/* GitHub 头像来自 OAuth，使用原生 img 避免额外域名限制 */}
                    <img
                      src={user.image || fallbackAvatar(displayName)}
                      alt={displayName}
                      className="h-7 w-7 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </span>
                  <span className="max-w-[88px] truncate text-xs font-medium text-soft">
                    {displayName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="icon-btn h-9 w-9"
                  title="退出登录"
                  aria-label="退出登录"
                >
                  <LogoutIcon className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn-secondary hidden px-4 py-2 text-xs lg:inline-flex"
              >
                <GithubIcon className="h-4 w-4" />
                GitHub 登录
              </Link>
            )}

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
              {item.protected && <LockIcon className="h-3.5 w-3.5 opacity-50" />}
            </Link>
          ))}

          <div className="my-2 divider-line" />

          {user ? (
            <div className="flex items-center justify-between gap-3 px-2 pb-1">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={user.image || fallbackAvatar(displayName)}
                  alt={displayName}
                  className="h-8 w-8 rounded-full border border-ice-300/30 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-soft">{displayName}</p>
                  <p className="truncate text-[10px] text-muted">@{user.login}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn-secondary shrink-0 px-3 py-1.5 text-[11px]"
              >
                退出
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="btn-primary mx-1 mb-2"
            >
              <GithubIcon className="h-4 w-4" />
              使用 GitHub 登录
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
