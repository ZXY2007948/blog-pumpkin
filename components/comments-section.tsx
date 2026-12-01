"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { MessageIcon, QuoteIcon } from "@/components/ui/icons";
import type { ArticleComment } from "@/lib/types";
import { fallbackAvatar, formatDateTime } from "@/lib/utils";

type Props = {
  slug: string;
  initialComments: ArticleComment[];
  storageAvailable: boolean;
};

/**
 * 文章底部评论卡片。
 * 评论写入 Vercel KV，仅登录用户可发布；评论不对游客接口暴露。
 */
export default function CommentsSection({
  slug,
  initialComments,
  storageAvailable,
}: Props) {
  const { data: session } = useSession();
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const user = session?.user;
  const displayName = user?.name || user?.login || "GitHub 用户";

  async function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/comments/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = (await response.json()) as {
        comment?: ArticleComment;
        error?: string;
      };
      if (!response.ok || !data.comment) {
        if (response.status === 401) {
          setError("登录状态已过期，请重新登录后再评论。");
        } else {
          setError(data.error || "评论发布失败，请稍后再试。");
        }
        return;
      }
      setComments((current) => [data.comment as ArticleComment, ...current]);
      setContent("");
    } catch {
      setError("网络连接失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="glass-card mt-10 p-6 sm:p-8" aria-labelledby="comments-title">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow eyebrow-dot">Discussion</p>
          <h2
            id="comments-title"
            className="mt-2.5 text-xl font-semibold tracking-tight text-[color:var(--text)]"
          >
            评论
          </h2>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
          <MessageIcon className="h-3.5 w-3.5" />
          {comments.length}
        </span>
      </div>

      {!storageAvailable && (
        <p className="mt-4 rounded-xl border border-ice-300/20 bg-ice-400/[0.05] px-3.5 py-2.5 text-[11px] leading-5 text-ice-200">
          当前未连接 Vercel KV，评论暂时无法保存。配置环境变量后即可使用。
        </p>
      )}

      <div className="mt-6 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-4">
        <div className="flex items-start gap-3">
          <span className="avatar-ring mt-0.5 block shrink-0">
            <img
              src={user?.image || fallbackAvatar(displayName)}
              alt={displayName}
              className="h-8 w-8 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          </span>
          <div className="min-w-0 flex-1">
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
              rows={3}
              maxLength={500}
              placeholder="写下你的想法，Ctrl / ⌘ + Enter 快速发布…"
              className="field min-h-[86px] resize-y border-0 bg-transparent px-0 py-0 text-[13px] focus:shadow-none"
              aria-label="评论内容"
            />
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-[color:var(--border)] pt-2.5">
              <span className="font-mono text-[9px] text-muted">{content.length} / 500</span>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={!content.trim() || submitting}
                className="btn-primary px-4 py-1.5 text-[11px] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {submitting ? "发布中…" : "发布评论"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[11px] leading-5 text-ice-200">
          {error}
        </p>
      )}

      <div className="mt-7 space-y-3">
        {comments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[color:var(--border-strong)] py-10 text-center">
            <QuoteIcon className="mx-auto h-5 w-5 text-ice-300/30" />
            <p className="mt-3 text-xs text-muted">还没有评论，来留下第一条吧。</p>
          </div>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={comment.avatar || fallbackAvatar(comment.name)}
                    alt={comment.name}
                    className="h-8 w-8 rounded-full border border-[color:var(--border)] object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-soft">{comment.name}</p>
                    <p className="truncate font-mono text-[9px] text-muted">@{comment.login}</p>
                  </div>
                </div>
                <time
                  dateTime={comment.createdAt}
                  className="shrink-0 text-[9px] text-muted"
                  title={comment.createdAt}
                >
                  {formatDateTime(comment.createdAt)}
                </time>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-[13px] leading-7 text-soft">
                {comment.content}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
