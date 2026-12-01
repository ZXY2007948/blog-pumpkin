import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import GithubLoginButton from "@/components/github-login-button";
import { getCurrentSession } from "@/lib/auth";
import {
  ArrowLeftIcon,
  BookIcon,
  CrystalIcon,
  MessageIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { safeCallbackUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "登录",
  description: "使用 GitHub 账号登录南瓜派个人博客。",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams: {
    callbackUrl?: string | string[];
    error?: string | string[];
  };
};

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "登录服务尚未完成配置，请检查 GitHub OAuth 与环境变量。",
  AccessDenied: "GitHub 授权被取消，或当前账号没有访问权限。",
  Verification: "登录链接已失效，请重新发起 GitHub 登录。",
  OAuthSignin: "无法发起 GitHub 授权，请稍后再试。",
  OAuthCallback: "GitHub 回调失败，请检查回调地址是否正确。",
  OAuthCreateAccount: "无法创建登录会话，请稍后再试。",
  Callback: "登录回调处理失败，请重新登录。",
  Default: "登录时发生未知错误，请重新尝试。",
};

/** 自定义 NextAuth 登录页。只展示 GitHub 登录，没有注册入口。 */
export default async function LoginPage({ searchParams }: Props) {
  const callbackUrl = safeCallbackUrl(searchParams.callbackUrl, "/");
  const session = await getCurrentSession();

  if (session) {
    redirect(callbackUrl);
  }

  const rawError = Array.isArray(searchParams.error)
    ? searchParams.error[0]
    : searchParams.error;
  const errorMessage = rawError
    ? ERROR_MESSAGES[rawError] || ERROR_MESSAGES.Default
    : null;

  return (
    <section className="page-top relative min-h-[78vh] pb-20">
      <div className="container-page">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ice-300"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          返回首页
        </Link>

        <div className="mx-auto mt-8 grid max-w-4xl items-stretch gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="glass-card relative overflow-hidden p-7 sm:p-10">
            <div
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-ice-400/[0.08] blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ice-300/20 bg-ice-400/[0.07] text-ice-300 shadow-glow">
                  <CrystalIcon className="h-5 w-5" />
                </span>
                <p className="eyebrow eyebrow-dot">GitHub OAuth</p>
              </div>

              <h1 className="mt-7 text-balance text-3xl font-semibold leading-tight tracking-tight text-[color:var(--text)]">
                用 GitHub 登录，
                <br />
                继续这次阅读。
              </h1>
              <p className="mt-4 text-sm leading-7 text-muted">
                南瓜派博客只支持 GitHub 一键登录，不提供自定义注册。
                登录后即可访问文章、随笔、留言板，并在文章底部参与评论。
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-ice-300/25 bg-ice-400/[0.06] px-4 py-3 text-xs leading-6 text-ice-200"
                >
                  {errorMessage}
                </div>
              )}

              <div className="mt-7">
                <GithubLoginButton callbackUrl={callbackUrl} />
              </div>

              <div className="mt-5 flex items-start gap-2 text-[11px] leading-5 text-muted">
                <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ice-400/80" />
                <span>
                  仅申请 GitHub 公开资料用于显示头像与用户名。登录即表示你同意通过
                  GitHub 完成身份验证。
                </span>
              </div>

              <div className="mt-8 border-t border-[color:var(--border)] pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                  Secure session / NextAuth
                </p>
              </div>
            </div>
          </div>

          <aside className="glass-card flex flex-col justify-between p-7">
            <div>
              <p className="eyebrow eyebrow-dot">After sign in</p>
              <ul className="mt-6 space-y-5">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-ice-300/15 bg-ice-400/[0.05] text-ice-300">
                    <BookIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-soft">阅读全部文章</p>
                    <p className="mt-1 text-[10px] leading-5 text-muted">
                      技术文章、随笔与文章评论都会解锁。
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-ice-300/15 bg-ice-400/[0.05] text-ice-300">
                    <MessageIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-soft">参与留言板</p>
                    <p className="mt-1 text-[10px] leading-5 text-muted">
                      提交留言、为喜欢的留言点赞，所有数据保存在 Vercel KV。
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ice-300/80">
                Privacy
              </p>
              <p className="mt-2 text-[10px] leading-5 text-muted">
                本站不会读取你的私有仓库、关注列表或邮箱通讯录，也不会把登录信息用于其他用途。
              </p>
            </div>
          </aside>
        </div>

        <p className="mx-auto mt-6 max-w-4xl text-center text-[10px] text-muted">
          登录遇到问题？请先确认 GitHub OAuth App 与 NEXTAUTH_URL 配置，详见项目根目录《部署配置文档.md》。
        </p>
      </div>
    </section>
  );
}
