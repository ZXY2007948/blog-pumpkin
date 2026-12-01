import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/article-body";
import AuthGate from "@/components/auth-gate";
import ScrollProgress from "@/components/scroll-progress";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  MessageIcon,
  QuoteIcon,
} from "@/components/ui/icons";
import { getCurrentSession } from "@/lib/auth";
import { renderMarkdown } from "@/lib/markdown";
import { getAdjacentPosts, getPost } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

type Props = {
  params: { slug: string };
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost("essay", params.slug);
  return {
    title: post?.title || "随笔",
    description: post?.description,
    robots: { index: false, follow: false },
  };
}

/** 随笔详情：必须 GitHub 登录，详情采用独立的文字卡片排版。 */
export default async function EssayDetailPage({ params }: Props) {
  const session = await getCurrentSession();
  if (!session) {
    return (
      <AuthGate
        pageName="随笔详情"
        callbackUrl={`/essays/${params.slug}`}
        description="这条随笔仅对已登录的 GitHub 用户开放。"
      />
    );
  }

  const post = await getPost("essay", params.slug);
  if (!post) notFound();

  const [{ html }, adjacent] = await Promise.all([
    renderMarkdown(post.content),
    getAdjacentPosts("essay", post.slug),
  ]);

  return (
    <>
      <ScrollProgress />
      <section className="page-top pb-20">
        <div className="container-page">
          <nav className="mb-6 flex items-center gap-2 text-[11px] text-muted" aria-label="面包屑">
            <Link
              href="/essays"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ice-300"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              随笔
            </Link>
            <span>/</span>
            <span className="max-w-[220px] truncate text-soft sm:max-w-md">{post.title}</span>
          </nav>

          <div className="mx-auto max-w-3xl">
            <header className="glass-card relative overflow-hidden p-7 sm:p-10">
              <div
                className="hero-crystal pointer-events-none absolute -right-12 -top-16 h-60 w-60 opacity-30"
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span key={tag} className="tag-pill tag-pill--static">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <QuoteIcon className="h-7 w-7 shrink-0 text-ice-400/20" />
                </div>
                <h1 className="mt-6 text-balance text-3xl font-semibold leading-[1.35] tracking-tight text-[color:var(--text)]">
                  {post.title}
                </h1>
                <p className="mt-3 text-sm leading-7 text-muted">{post.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[color:var(--border)] pt-4 text-[11px] text-muted">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="h-3.5 w-3.5" />
                    {post.readingTime} 分钟
                  </span>
                </div>
              </div>
            </header>

            <article className="glass-card mt-5 p-6 sm:p-10">
              <ArticleBody html={html} />
            </article>

            <nav className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="上一篇与下一篇">
              {adjacent.prev ? (
                <Link
                  href={`/essays/${adjacent.prev.slug}`}
                  className="glass-card glass-card--hover group p-5"
                >
                  <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    <ArrowLeftIcon className="h-3 w-3" />
                    上一篇
                  </p>
                  <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-6 text-soft transition-colors group-hover:text-ice-300">
                    {adjacent.prev.title}
                  </p>
                </Link>
              ) : (
                <div className="hidden rounded-card border border-dashed border-[color:var(--border)] sm:block" />
              )}
              {adjacent.next ? (
                <Link
                  href={`/essays/${adjacent.next.slug}`}
                  className="glass-card glass-card--hover group p-5 text-right"
                >
                  <p className="flex items-center justify-end gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    下一篇
                    <ArrowRightIcon className="h-3 w-3" />
                  </p>
                  <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-6 text-soft transition-colors group-hover:text-ice-300">
                    {adjacent.next.title}
                  </p>
                </Link>
              ) : (
                <div className="hidden rounded-card border border-dashed border-[color:var(--border)] sm:block" />
              )}
            </nav>

            <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-card border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-sm font-medium text-soft">读完了，想聊两句？</p>
                <p className="mt-1 text-[11px] text-muted">留言板随时开放，登录后即可留言。</p>
              </div>
              <Link href="/guestbook" className="btn-primary shrink-0 text-xs">
                <MessageIcon className="h-4 w-4" />
                去留言板
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
