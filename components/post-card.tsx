import Link from "next/link";
import type { MouseEventHandler } from "react";
import { ClockIcon, QuoteIcon } from "@/components/ui/icons";
import type { PostMeta } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type Props = {
  post: PostMeta;
  index?: number;
  className?: string;
  /** 首页需要拦截未登录点击并弹出登录卡片。 */
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

const COVER_VARIANTS = ["", "cover-art--teal", "cover-art--steel"];

/**
 * 文章 / 随笔列表卡片。
 * 文章带缩略封面占位；随笔更轻，使用引号与摘要排版。
 */
export default function PostCard({ post, index = 0, className, onClick }: Props) {
  const isEssay = post.kind === "essay";
  const href = isEssay ? `/essays/${post.slug}` : `/articles/${post.slug}`;
  const number = String(index + 1).padStart(2, "0");

  if (isEssay) {
    return (
      <article className={cn("glass-card glass-card--hover group h-full", className)}>
        <Link href={href} onClick={onClick} className="flex h-full flex-col p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <span className="tag-pill tag-pill--static">
              {post.tags[0] || "随笔"}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
              Essay {number}
              <QuoteIcon className="h-3.5 w-3.5 text-ice-400/60" />
            </span>
          </div>

          <h3 className="mt-5 line-clamp-2 text-lg font-semibold leading-7 tracking-tight text-[color:var(--text)] transition-colors group-hover:text-ice-300">
            {post.title}
          </h3>
          <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-6 text-muted">
            {post.description}
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-[color:var(--border)] pt-4">
            <time dateTime={post.date} className="text-[11px] text-muted">
              {formatDate(post.date)}
            </time>
            <span className="flex items-center gap-1 text-[11px] text-muted">
              <ClockIcon className="h-3.5 w-3.5" />
              {post.readingTime} 分钟
            </span>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className={cn("glass-card glass-card--hover group h-full", className)}>
      <Link href={href} onClick={onClick} className="flex h-full flex-col">
        <div
          className={cn(
            "cover-art relative aspect-[16/9] w-full overflow-hidden",
            COVER_VARIANTS[index % COVER_VARIANTS.length],
          )}
        >
          {post.cover ? (
            // 本地 / 远程封面均可；远程域名需在 next.config.mjs 中放行。
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.cover}
              alt=""
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="relative flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-ice-200/20 bg-night-950/30 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ice-100/70 backdrop-blur">
                  {post.tags[0] || "Article"}
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] text-ice-100/40">
                  / {number}
                </span>
              </div>
              <div className="flex items-end justify-between gap-4">
                <span className="max-w-[70%] font-mono text-[10px] uppercase leading-5 tracking-[0.18em] text-ice-100/35">
                  Data · Web · Network
                </span>
                <span className="h-10 w-10 border border-ice-200/15 bg-ice-200/[0.03] [clip-path:polygon(50%_0%,100%_30%,80%_100%,20%_100%,0%_30%)]" />
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/50 via-transparent to-transparent opacity-60" />
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag-pill tag-pill--static">
                {tag}
              </span>
            ))}
          </div>

          <h3 className="mt-4 line-clamp-2 text-lg font-semibold leading-7 tracking-tight text-[color:var(--text)] transition-colors group-hover:text-ice-300">
            {post.title}
          </h3>
          <p className="mt-2.5 line-clamp-2 flex-1 text-[13px] leading-6 text-muted">
            {post.description}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-[color:var(--border)] pt-4 text-[11px] text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span className="flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5" />
              {post.readingTime} 分钟
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
