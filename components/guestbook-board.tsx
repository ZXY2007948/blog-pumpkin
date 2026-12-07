"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageIcon, QuoteIcon } from "@/components/ui/icons";
import {
  fetchGuestbookMessages,
  submitGuestbookMessage,
  guestbookStoreConfigured,
  type GuestbookRow,
} from "@/lib/guestbook-store";

type Props = {
  initialMessages: GuestbookRow[];
};

const NAME_MAX = 40;
const EMAIL_MAX = 254;
const CONTENT_MAX = 500;

function counterState(length: number, max: number) {
  if (length > max) return "over";
  if (length >= max * 0.9) return "near";
  return "idle";
}

function formatTime(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * 静态站点留言板：
 * - 访客无需登录，填昵称、邮箱、留言即可提交
 * - 数据存 Supabase 公开表，匿名客户端只允许读取与新增
 * - 不提供公开编辑、删除入口，避免匿名数据被恶意修改
 */
export default function GuestbookBoard({ initialMessages }: Props) {
  const [messages, setMessages] = useState<GuestbookRow[]>(initialMessages);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(initialMessages.length === 0);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [newestId, setNewestId] = useState("");

  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialMessages.length > 0) {
      setLoading(false);
      return;
    }
    let cancelled = false;

    async function loadMessages() {
      try {
        const rows = await fetchGuestbookMessages();
        if (!cancelled) {
          setMessages(rows);
          setLoadError("");
        }
      } catch {
        if (!cancelled) setLoadError("回声暂时没有传回来，刷新一次试试。");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadMessages();
    return () => {
      cancelled = true;
    };
    // initialMessages 只作为首屏数据，后续刷新交给本组件。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const latestTime = useMemo(() => {
    if (messages.length === 0) return "";
    return formatTime(messages[0].created_at);
  }, [messages]);

  const nameInitial = name.trim().slice(0, 1).toUpperCase() || "?";

  function validate() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedContent = content.trim();

    if (!trimmedName) return "留个称呼吧，不必是真名。";
    if (trimmedName.length > NAME_MAX) return `称呼最多 ${NAME_MAX} 个字。`;
    if (!trimmedEmail) return "留一个邮箱，我才好回信。";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return "这个邮箱好像少了一点什么。";
    }
    if (!trimmedContent) return "话还没写呢。";
    if (trimmedContent.length > CONTENT_MAX) {
      return `这段有点长，${CONTENT_MAX} 字以内更刚好。`;
    }
    return "";
  }

  async function handleSubmit() {
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedContent = content.trim();
    const error = validate();

    setFormError("");
    setSuccessMessage("");

    if (error) {
      setFormError(error);
      return;
    }

    setSubmitting(true);
    try {
      const row = await submitGuestbookMessage({
        name: trimmedName,
        email: trimmedEmail,
        content: trimmedContent,
      });
      setMessages((current) => [row, ...current]);
      setNewestId(row.id);
      setName("");
      setEmail("");
      setContent("");
      setSuccessMessage("收下了。这一句，我记着。");
    } catch (submitError) {
      setFormError(
        submitError instanceof Error
          ? submitError.message
          : "这句话没送出去，稍后再试一次。",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function focusComposer() {
    if (nameRef.current) {
      nameRef.current.focus();
      return;
    }
    contentRef.current?.focus();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
      {/* 留言表单 */}
      <section
        id="write-note"
        className="glass-card p-6 sm:p-7 lg:sticky lg:top-28"
        aria-labelledby="write-message-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow eyebrow-dot">Leave a note</p>
            <h2
              id="write-message-title"
              className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
            >
              写几句话
            </h2>
            <p className="mt-2 text-[11.5px] leading-5 text-muted">
              不必长。三两句，也算在冷天里取一次暖。
            </p>
          </div>
          <span className="gb-icon-badge">
            <MessageIcon className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-6 grid gap-4">
          {/* 昵称：带首字母预览 */}
          <label className="block">
            <span className="gb-label">
              昵称<span className="gb-label-req">*</span>
            </span>
            <div className="mt-2 flex items-center gap-3">
              <span className="gb-avatar-ring shrink-0">
                <span className="gb-avatar">{nameInitial}</span>
              </span>
              <input
                ref={nameRef}
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={NAME_MAX}
                placeholder="想让我怎么称呼你？"
                className="field"
                aria-label="昵称"
              />
            </div>
          </label>

          {/* 邮箱 */}
          <label className="block">
            <span className="gb-label">
              邮箱<span className="gb-label-req">*</span>
            </span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={EMAIL_MAX}
              type="email"
              placeholder="you@example.com"
              className="field mt-2"
              aria-label="邮箱"
            />
            <span className="mt-1.5 block text-[10.5px] leading-4 text-muted">
              只用来回信，不会出现在页面上。
            </span>
          </label>

          {/* 内容 */}
          <label className="block">
            <span className="gb-label">
              留言内容<span className="gb-label-req">*</span>
            </span>
            <textarea
              ref={contentRef}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
              rows={6}
              maxLength={CONTENT_MAX}
              placeholder="最近在读什么书，在写哪段代码，哪场球打得痛快。写下来就好，我会认真读。别写伤人、抬杠或广告，这里不收。"
              className="field mt-2 min-h-[158px] resize-y leading-7"
              aria-label="留言内容"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="gb-counter" data-state={counterState(content.length, CONTENT_MAX)}>
                {content.length} / {CONTENT_MAX}
              </span>
              <span className="hidden font-mono text-[10px] text-muted sm:block">
                Ctrl / ⌘ + Enter 直接提交
              </span>
            </div>
          </label>
        </div>

        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!content.trim() || submitting}
          className="btn-primary mt-5 w-full py-2.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {submitting ? "正在送达…" : "把话留下"}
        </button>

        {formError && (
          <p role="alert" className="gb-callout gb-callout--error mt-3">
            {formError}
          </p>
        )}

        {successMessage && (
          <p role="status" className="gb-callout gb-callout--success mt-3">
            {successMessage}
          </p>
        )}

        {!guestbookStoreConfigured && (
          <p className="gb-callout mt-3">数据库还没接上，留言暂时存不住。</p>
        )}

        <div className="divider-line mt-6" />
        <p className="mt-4 text-[10.5px] leading-5 text-muted">
          留言会公开留在这一页，请留几分善意。人身攻击、恶意辱骂与广告，我会直接删掉，不另作说明。想收回自己的话，写封信给我就好。
        </p>
      </section>

      {/* 留言列表 */}
      <section aria-labelledby="message-list-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow eyebrow-dot">Guestbook</p>
            <h2
              id="message-list-title"
              className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
            >
              所有回声
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="gb-chip">
              共 <strong>{messages.length}</strong> 条
            </span>
            {latestTime && (
              <span className="gb-chip gb-chip--quiet">最近 {latestTime}</span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3.5" aria-busy="true" aria-live="polite">
            {[0, 1, 2].map((index) => (
              <div key={index} className="glass-card p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="gb-skeleton h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="gb-skeleton h-2.5 w-24" />
                    <div className="gb-skeleton h-2 w-16" />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="gb-skeleton h-2.5 w-full" />
                  <div className="gb-skeleton h-2.5 w-4/5" />
                </div>
              </div>
            ))}
            <p className="pt-1 text-center text-[11px] text-muted">正在听回声…</p>
          </div>
        ) : loadError ? (
          <div className="glass-card gb-placeholder px-6 py-14 text-center">
            <p className="text-sm font-medium text-soft">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-secondary mt-5 text-xs"
            >
              再刷新一次
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="glass-card gb-placeholder px-6 py-14 text-center">
            <span className="gb-empty-icon">
              <QuoteIcon className="h-6 w-6" />
            </span>
            <p className="mt-5 text-[15px] font-medium text-[color:var(--text)]">这里还很安静</p>
            <p className="mt-2 max-w-[300px] text-balance text-xs leading-6 text-muted">
              第一句话，等你来写。写完之后，这一页就不算空白了。
            </p>
            <button type="button" onClick={focusComposer} className="btn-secondary mt-6 text-xs">
              我来写第一句
            </button>

            <div className="gb-empty-meta">
              <div>
                <p className="gb-meta-label">昵称与时间</p>
                <p className="gb-meta-text">会随留言一起展示</p>
              </div>
              <div>
                <p className="gb-meta-label">邮箱</p>
                <p className="gb-meta-text">只用来回信，不公开</p>
              </div>
              <div>
                <p className="gb-meta-label">恶意评论</p>
                <p className="gb-meta-text">辱骂与广告一律删除</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {messages.map((message, index) => (
              <article
                key={message.id}
                className={`glass-card glass-card--hover gb-message p-5 sm:p-6 ${
                  message.id === newestId ? "gb-message--new" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="gb-avatar-ring shrink-0">
                      <span className="gb-avatar">{message.name.slice(0, 1).toUpperCase()}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="max-w-[190px] truncate text-[13px] font-medium text-[color:var(--text)]">
                        {message.name}
                      </p>
                      <time
                        dateTime={message.created_at}
                        className="mt-0.5 block font-mono text-[9.5px] tracking-wide text-muted"
                        title={formatTime(message.created_at)}
                      >
                        {formatTime(message.created_at)}
                      </time>
                    </div>
                  </div>
                  <span className="gb-index">
                    #{String(messages.length - index).padStart(2, "0")}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-wrap break-words text-[13.5px] leading-7 text-soft">
                  {message.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
