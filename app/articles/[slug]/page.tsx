import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/article-body";
import AuthGate from "@/components/auth-gate";
import CommentsSection from "@/components/comments-section";
import ScrollProgress from "@/components/scroll-progress";
import TableOfContents from "@/components/table-of-contents";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  CrystalIcon,
} from "@/components/ui/icons";
import { getCurrentSession } from "@/lib/auth";
import { getArticleComments } from "@/lib/comments";
import { isKvConfigured } from "@/lib/kv";
import { renderMarkdown } from "@/lib/markdown";
import { getAdjacentPosts, getPost } from "@/lib/posts";
import type { ArticleComment } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type Props = {
  params: { slug: string };
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost("article", params.slug);
  return {
    title: post?.title || "文章",
    description: post?.description,
    robots: { index: false, follow: false },
  };
}

/**
 * 文章详情：必须 GitHub 登录。
 * 未登录时在服务端直接返回登录卡片，正文与评论不会进入 HTML。
 */
export default async function ArticleDetailPage({ params }: Props) {
  const session = await getCurrentSession();
  if (!session) {
    return (
      <AuthGate
        pageName="文章详情"
        callbackUrl={`/articles/${params.slug}`}
        description="这篇技术文章仅对已登录的 GitHub 用户开放。"
      />
    );
  }

  const post = await getPost("article", params.slug);
  if (!post) notFound();

  const [{ html, headings }, adjacent] = await Promise.all([
    renderMarkdown(post.content),
    getAdjacentPosts("article", post.slug),
  ]);

  let comments: ArticleComment[] = [];
  let commentStorageError = false;
  if (isKvConfigured) {
    try {
      comments = await getArticleComments(post.slug);
    } catch {
      commentStorageError = true;
    }
  }

  return (
    <>
      <ScrollProgress />
      <section className="page-top pb-20">
        <div className="container-page">
          <nav className="mb-6 flex items-center gap-2 text-[11px] text-muted" aria-label="面包屑">
            <Link href="/articles" className="inline-flex items-center gap-1.5 transition-colors hover:text-ice-300">
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              文章
            </Link>
            <span>/</span>
            <span className="max-w-[220px] truncate text-soft sm:max-w-md">{post.title}</span>
          </nav>

          <header className="glass-card relative overflow-hidden p-6 sm:p-9">
            <div
              className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-ice-400/[0.07] blur-3xl"
              aria-hidden="true"
            />
            <div
              className="hero-crystal pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-25"
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2">
                {post.tags.map((tag) => (
                  <span key={tag} className="tag-pill tag-pill--static">
                    {tag}
                  </span>
                ))}
              </div>

              <h1 className="mt-5 max-w-4xl text-balance text-3xl font-semibold leading-[1.28] tracking-tight text-[color:var(--text)] sm:text-4xl">
                {post.title}
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">{post.description}</p>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[color:var(--border)] pt-4 text-[11px] text-muted">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span className="flex items-center gap-1.5">
                  <ClockIcon className="h-3.5 w-3.5" />
                  预计阅读 {post.readingTime} 分钟
                </span>
                <span className="flex items-center gap-1.5">
                  <CrystalIcon className="h-3.5 w-3.5 text-ice-400/70" />
                  技术文章
                </span>
              </div>
            </div>
          </header>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_248px]">
            <div className="min-w-0">
              <article className="glass-card p-5 sm:p-8 lg:p-10">
                <ArticleBody html={html} />
              </article>

              <nav className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="上一篇与下一篇">
                {adjacent.prev ? (
                  <Link
                    href={`/articles/${adjacent.prev.slug}`}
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
                    href={`/articles/${adjacent.next.slug}`}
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

              <CommentsSection
                slug={post.slug}
                initialComments={comments}
                storageAvailable={isKvConfigured && !commentStorageError}
              />
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-4">
                {headings.length > 0 && (
                  <div className="glass-card p-5">
                    <TableOfContents headings={headings} />
                  </div>
                )}
                <div className="glass-card p-5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                    Reading mode
                  </p>
                  <p className="mt-3 text-[11px] leading-5 text-muted">
                    侧边目录会自动跟随当前章节。代码块右上角可一键复制，支持 SQL / Java /
                    HTML / Shell 高亮。
                  </p>
                  <Link
                    href="/articles"
                    className="mt-4 inline-flex items-center gap-1.5 text-[10px] text-ice-300 hover:text-ice-200"
                  >
                    <ArrowLeftIcon className="h-3 w-3" />
                    返回文章列表
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
