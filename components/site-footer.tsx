import Link from "next/link";
import { GithubIcon, MailIcon } from "@/components/ui/icons";
import { NAV_ITEMS, SITE } from "@/lib/site";

/** 全站页脚。邮箱与 GitHub 是占位地址，请在 lib/site.ts 中替换。 */
export default function SiteFooter() {
  return (
    <footer className="relative z-10 mt-24 border-t border-[color:var(--border)]">
      <div className="container-page py-10 sm:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-wide text-[color:var(--text)]">
                {SITE.name}
              </span>
              <span className="h-1 w-1 rounded-full bg-ice-400" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                {SITE.realName}
              </span>
            </div>
            <p className="mt-3 text-xs leading-6 text-muted">
              记录大数据、Web 开发与计算机网络的学习路径。
              <br />
              保持好奇，认真做事，持续深耕。
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={`mailto:${SITE.email}`}
                className="icon-btn h-9 w-9"
                aria-label="发送邮件"
                title={SITE.email}
              >
                <MailIcon className="h-4 w-4" />
              </a>
              <a
                href={SITE.github}
                target="_blank"
                rel="noreferrer"
                className="icon-btn h-9 w-9"
                aria-label="访问 GitHub 仓库"
                title="GitHub 代码仓库"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--border)] px-2.5 py-1 text-[10px] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(94,230,221,0.8)]" />
                Systems online
              </span>
            </div>
          </div>

          <nav className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-xs sm:grid-cols-2" aria-label="页脚导航">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted transition-colors hover:text-ice-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[color:var(--border)] pt-5 text-[10px] tracking-wide text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name} · {SITE.realName}. Built with
            Next.js.
          </p>
          <p className="font-mono uppercase tracking-[0.18em]">
            Winter / Technology / Minimal
          </p>
        </div>
      </div>
    </footer>
  );
}
