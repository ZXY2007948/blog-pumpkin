"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { HeartIcon, MessageIcon, QuoteIcon } from "@/components/ui/icons";
import type { GuestbookMessage } from "@/lib/types";
import { cn, fallbackAvatar, formatDateTime } from "@/lib/utils";

type Props = {
  initialMessages: GuestbookMessage[];
  storageAvailable: boolean;
};

/**
 * 留言板交互：
 * - 登录用户提交留言，立即出现在列表顶部
 * - 留言倒序展示，独立霜玻璃卡片
 * - 点赞 / 取消点赞写入 Vercel KV，按钮选中为冷青色并带轻微缩放
 */
export default function GuestbookBoard({ initialMessages, storageAvailable }: Props) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState(initialMessages);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingLikes, setPendingLikes] = useState<Set<string>>(new Set());
  const [formError, setFormError] = useState("");
  const [likeError, setLikeError] = useState("");

  const user = session?.user;
  const displayName = user?.name || user?.login || "GitHub 用户";

  async function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = (await response.json()) as {
        message?: GuestbookMessage;
        error?: string;
      };
      if (!response.ok || !data.message) {
        setFormError(
          response.status === 401
            ? "登录状态已过期，请重新登录后再留言。"
            : data.error || "留言发送失败，请稍后再试。",
        );
        return;
      }
      setMessages((current) => [data.message as GuestbookMessage, ...current]);
      setContent("");
    } catch {
      setFormError("网络连接失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleLike(message: GuestbookMessage) {
    if (pendingLikes.has(message.id)) return;

    setLikeError("");
    setPendingLikes((current) => new Set(current).add(message.id));

    // 乐观更新，请求失败再回滚。
    setMessages((current) =>
      current.map((item) =>
        item.id === message.id
          ? {
              ...item,
              likedByMe: !item.likedByMe,
              likes: Math.max(0, item.likes + (item.likedByMe ? -1 : 1)),
            }
          : item,
      ),
    );

    try {
      const response = await fetch(`/api/guestbook/${encodeURIComponent(message.id)}/like`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        likes?: number;
        liked?: boolean;
        error?: string;
      };
      if (!response.ok || typeof data.likes !== "number" || typeof data.liked !== "boolean") {
        throw new Error(
          response.status === 401
            ? "登录状态已过期，请重新登录后再点赞。"
            : data.error || "点赞失败，请稍后再试。",
        );
      }
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id
            ? { ...item, likes: data.likes as number, likedByMe: data.liked as boolean }
            : item,
        ),
      );
    } catch (error) {
      setMessages((current) =>
        current.map((item) => (item.id === message.id ? message : item)),
      );
      setLikeError(error instanceof Error ? error.message : "点赞失败，请稍后再试。");
    } finally {
      setPendingLikes((current) => {
        const next = new Set(current);
        next.delete(message.id);
        return next;
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
      {/* 留言表单 */}
      <section className="glass-card p-6 sm:p-7 lg:sticky lg:top-28" aria-labelledby="write-message-title">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow eyebrow-dot">Leave a note</p>
            <h2
              id="write-message-title"
              className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
            >
              写一条留言
            </h2>
          </div>
          <MessageIcon className="h-5 w-5 text-ice-300/60" />
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-3">
          <span className="avatar-ring block shrink-0">
            <img
              src={user?.image || fallbackAvatar(displayName)}
              alt={displayName}
              className="h-9 w-9 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-soft">{displayName}</p>
            <p className="truncate font-mono text-[9px] text-muted">@{user?.login || "github"}</p>
          </div>
          <span className="ml-auto shrink-0 rounded-full border border-ice-300/20 bg-ice-400/[0.05] px-2 py-0.5 text-[8px] uppercase tracking-[0.15em] text-ice-300/80">
            Verified
          </span>
        </div>

        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
              event.preventDefault();
              void handleSubmit();
            }
          }}
          rows={6}
          maxLength={500}
          placeholder="最近在学什么？有什么想说的？不必客套，认真写就好。"
          className="field mt-4 min-h-[160px] resize-y leading-7"
          aria-label="留言内容"
        />

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] text-muted">{content.length} / 500</span>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!content.trim() || submitting}
            className="btn-primary px-5 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submitting ? "发送中…" : "提交留言"}
          </button>
        </div>

        {formError && (
          <p role="alert" className="mt-3 text-[11px] leading-5 text-ice-200">
            {formError}
          </p>
        )}

        {!storageAvailable && (
          <p className="mt-4 rounded-xl border border-ice-300/20 bg-ice-400/[0.05] px-3.5 py-2.5 text-[11px] leading-5 text-ice-200">
            当前未连接 Vercel KV，留言与点赞暂时无法保存。请先完成环境变量配置。
          </p>
        )}

        <div className="mt-6 border-t border-[color:var(--border)] pt-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            House rules
          </p>
          <p className="mt-2 text-[10px] leading-5 text-muted">
            保持友善与真诚。留言会显示你的 GitHub 头像和用户名，提交即公开可见。
          </p>
        </div>
      </section>

      {/* 留言列表 */}
      <section aria-labelledby="message-list-title">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow eyebrow-dot">Guestbook</p>
            <h2
              id="message-list-title"
              className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
            >
              全部留言
            </h2>
          </div>
          <span className="font-mono text-[10px] text-muted">
            {messages.length} messages · newest first
          </span>
        </div>

        {likeError && (
          <p role="alert" className="mb-3 text-[11px] leading-5 text-ice-200">
            {likeError}
          </p>
        )}

        {messages.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center px-6 py-16 text-center">
            <QuoteIcon className="h-7 w-7 text-ice-300/30" />
            <p className="mt-4 text-sm font-medium text-soft">还没有留言</p>
            <p className="mt-2 text-xs text-muted">成为第一个留下痕迹的人。</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {messages.map((message, index) => {
              const pending = pendingLikes.has(message.id);
              return (
                <article
                  key={message.id}
                  className="glass-card glass-card--hover p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="avatar-ring block shrink-0">
                        <img
                          src={message.avatar || fallbackAvatar(message.name)}
                          alt={message.name}
                          className="h-10 w-10 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="max-w-[180px] truncate text-[13px] font-medium text-[color:var(--text)]">
                            {message.name}
                          </p>
                          <span className="font-mono text-[9px] text-muted">
                            @{message.login}
                          </span>
                        </div>
                        <time
                          dateTime={message.createdAt}
                          className="mt-0.5 block text-[9px] text-muted"
                          title={message.createdAt}
                        >
                          {formatDateTime(message.createdAt)}
                        </time>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[9px] text-muted/70">
                      #{String(messages.length - index).padStart(2, "0")}
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap break-words text-[13.5px] leading-7 text-soft">
                    {message.content}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[color:var(--border)] pt-3">
                    <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted">
                      Guestbook
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleLike(message)}
                      disabled={pending}
                      className={cn("like-button", pending && "cursor-wait opacity-70")}
                      data-liked={message.likedByMe}
                      aria-pressed={message.likedByMe}
                      aria-label={message.likedByMe ? "取消点赞" : "点赞"}
                    >
                      <HeartIcon
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          message.likedByMe && "scale-110 fill-current",
                        )}
                      />
                      {message.likes}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
