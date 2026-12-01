import Link from "next/link";
import GithubLoginButton from "@/components/github-login-button";
import { CrystalIcon, LockIcon, ShieldIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Props = {
  title?: string;
  message?: string;
  callbackUrl: string;
  compact?: boolean;
  className?: string;
  showBackHome?: boolean;
};

/**
 * 冬日风格登录卡片。
 * 同时用于：受保护页面的整页拦截、首页内容预览弹窗、/login 登录页。
 */
export default function LoginCard({
  title = "该内容需要 GitHub 账号登录后才可查看",
  message = "文章、随笔与留言板仅对已登录的 GitHub 用户开放。登录不会创建新账号，也不会读取你的私有仓库。",
  callbackUrl,
  compact = false,
  className,
  showBackHome = false,
}: Props) {
  return (
    <section
      className={cn(
        "glass-card relative w-full overflow-hidden",
        compact ? "p-6 sm:p-7" : "p-7 sm:p-10",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-ice-400/[0.09] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="hero-crystal pointer-events-none absolute -bottom-10 right-4 h-36 w-36 opacity-30"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ice-300/20 bg-ice-400/[0.08] text-ice-300 shadow-glow">
            <LockIcon className="h-5 w-5" />
          </span>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
            <CrystalIcon className="h-3.5 w-3.5 text-ice-400" />
            Members only
          </div>
        </div>

        <h2
          id="login-card-title"
          className={cn(
            "mt-6 break-keep text-balance font-semibold tracking-tight text-[color:var(--text)]",
            compact ? "text-xl leading-8" : "text-2xl leading-[1.45] sm:text-[28px]",
          )}
        >
          {title}
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted">{message}</p>

        <div className="my-6 divider-line" />

        <GithubLoginButton callbackUrl={callbackUrl} />

        <div className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
          <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ice-400/80" />
          <span>仅使用 GitHub 公开资料进行身份识别；你的登录状态由加密 Cookie 保存。</span>
        </div>

        {showBackHome && (
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs text-muted transition-colors hover:text-ice-300"
            >
              ← 先回首页逛逛
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
