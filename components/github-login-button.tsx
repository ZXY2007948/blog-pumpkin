"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Props = {
  callbackUrl?: string;
  label?: string;
  className?: string;
  compact?: boolean;
};

/**
 * 全站唯一的登录入口：GitHub OAuth。
 * 不提供任何账号密码注册或自定义注册。
 */
export default function GithubLoginButton({
  callbackUrl = "/",
  label = "使用 GitHub 登录",
  className,
  compact = false,
}: Props) {
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    try {
      // 登录成功后回到原页面；OAuth 失败时 NextAuth 会跳转 /login?error=...
      await signIn("github", { callbackUrl });
    } catch {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogin}
      disabled={loading}
      className={cn(
        "btn-primary group w-full disabled:cursor-wait disabled:opacity-70",
        compact && "px-4 py-2 text-xs",
        className,
      )}
    >
      <GithubIcon className="h-[18px] w-[18px]" />
      <span>{loading ? "正在连接 GitHub…" : label}</span>
    </button>
  );
}
