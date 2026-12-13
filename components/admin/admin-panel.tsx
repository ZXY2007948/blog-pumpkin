"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import type { PostRow } from "@/lib/posts-store";

type Kind = "article" | "essay";

interface PostForm {
  kind: Kind;
  slug: string;
  title: string;
  description: string;
  tags: string;
  post_date: string;
  cover: string;
  body: string;
  draft: boolean;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

const emptyForm: PostForm = {
  kind: "article",
  slug: "",
  title: "",
  description: "",
  tags: "",
  post_date: today(),
  cover: "",
  body: "",
  draft: false,
};

/** 后台文章管理：列表 + 新建 / 编辑 / 删除。 */
export default function AdminPanel() {
  const [rows, setRows] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(false);
  const [current, setCurrent] = useState<PostRow | null>(null);
  const [form, setForm] = useState<PostForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/admin/posts");
      if (res.status === 401) {
        window.location.reload();
        return;
      }
      if (!res.ok) throw new Error("加载失败");
      const data = (await res.json()) as PostRow[];
      setRows(data);
    } catch {
      setLoadError("文章列表加载失败，刷新一次试试。");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startNew() {
    setCurrent(null);
    setForm(emptyForm);
    setEditing(true);
    setError("");
    setMessage("");
  }

  function startEdit(row: PostRow) {
    setCurrent(row);
    setForm({
      kind: row.kind,
      slug: row.slug,
      title: row.title,
      description: row.description,
      tags: row.tags.join(", "),
      post_date: row.post_date.slice(0, 10),
      cover: row.cover ?? "",
      body: row.body,
      draft: row.draft,
    });
    setEditing(true);
    setError("");
    setMessage("");
  }

  function cancelEdit() {
    setEditing(false);
    setCurrent(null);
    setForm(emptyForm);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    const tags = form.tags
      .split(/[,，]/)
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      kind: form.kind,
      slug: form.slug.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      tags,
      post_date: form.post_date,
      cover: form.cover.trim() || null,
      body: form.body.trim(),
      draft: form.draft,
    };

    try {
      const url = current ? `/api/admin/posts/${current.slug}` : "/api/admin/posts";
      const res = await fetch(url, {
        method: current ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "保存失败");

      setMessage(current ? "已更新。" : "已保存。");
      cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败，请稍后再试。");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: PostRow) {
    if (!window.confirm(`确定删除《${row.title}》？删除后不可恢复。`)) return;

    const res = await fetch(`/api/admin/posts/${row.slug}`, { method: "DELETE" });
    if (res.ok) {
      await load();
    } else {
      setError("删除失败，请稍后再试。");
    }
  }

  function patch<K extends keyof PostForm>(key: K, value: PostForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <section className="page-top pb-20 pt-28">
      <div className="container-page">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow eyebrow-dot">Admin / 内容管理</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">
              文章与随笔
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={startNew} className="btn-primary text-xs">
              新建内容
            </button>
            <button
              type="button"
              onClick={() => void signOut({ callbackUrl: "/" })}
              className="btn-secondary text-xs"
            >
              退出登录
            </button>
          </div>
        </div>

        {message && <p role="status" className="gb-callout gb-callout--success mt-4">{message}</p>}
        {error && <p role="alert" className="gb-callout gb-callout--error mt-4">{error}</p>}

        {editing && (
          <form onSubmit={handleSave} className="glass-card mt-6 grid gap-4 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[color:var(--text)]">
                {current ? "编辑内容" : "新建内容"}
              </h2>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={form.draft}
                    onChange={(event) => patch("draft", event.target.checked)}
                  />
                  存为草稿（不公开）
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="gb-label">类型</span>
                <select
                  value={form.kind}
                  onChange={(event) => patch("kind", event.target.value as Kind)}
                  className="field mt-2"
                >
                  <option value="article">文章（技术记录）</option>
                  <option value="essay">随笔</option>
                </select>
              </label>

              <label className="block">
                <span className="gb-label">Slug（网址）</span>
                <input
                  value={form.slug}
                  onChange={(event) => patch("slug", event.target.value)}
                  disabled={Boolean(current)}
                  placeholder="例如 sql-window-functions"
                  className="field mt-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="gb-label">标题</span>
                <input
                  value={form.title}
                  onChange={(event) => patch("title", event.target.value)}
                  placeholder="文章标题"
                  className="field mt-2"
                  required
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="gb-label">简介（卡片摘要，可留空）</span>
                <textarea
                  value={form.description}
                  onChange={(event) => patch("description", event.target.value)}
                  rows={2}
                  placeholder="一句话说明这篇写了什么"
                  className="field mt-2 resize-y"
                />
              </label>

              <label className="block">
                <span className="gb-label">标签（逗号分隔）</span>
                <input
                  value={form.tags}
                  onChange={(event) => patch("tags", event.target.value)}
                  placeholder="大数据, 前端开发"
                  className="field mt-2"
                />
              </label>

              <label className="block">
                <span className="gb-label">发布日期</span>
                <input
                  type="date"
                  value={form.post_date}
                  onChange={(event) => patch("post_date", event.target.value)}
                  className="field mt-2"
                  required
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="gb-label">封面图地址（可留空）</span>
                <input
                  value={form.cover}
                  onChange={(event) => patch("cover", event.target.value)}
                  placeholder="/covers/example.jpg 或 https://…"
                  className="field mt-2"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="gb-label">正文（Markdown）</span>
                <textarea
                  value={form.body}
                  onChange={(event) => patch("body", event.target.value)}
                  rows={14}
                  placeholder={"## 一、背景\n\n正文用 Markdown 写，支持代码块、列表、引用、表格。"}
                  className="field mt-2 min-h-[240px] resize-y leading-7"
                  required
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary text-xs disabled:cursor-not-allowed disabled:opacity-45"
              >
                {saving ? "保存中…" : current ? "保存修改" : "保存内容"}
              </button>
              <button type="button" onClick={cancelEdit} className="btn-secondary text-xs">
                取消
              </button>
            </div>
          </form>
        )}

        <div className="mt-6">
          {loading ? (
            <p className="py-10 text-center text-sm text-muted">正在加载内容…</p>
          ) : loadError ? (
            <p className="glass-card gb-placeholder px-6 py-10 text-center text-sm text-muted">
              {loadError}
            </p>
          ) : rows.length === 0 ? (
            <div className="glass-card gb-placeholder px-6 py-14 text-center">
              <p className="mt-4 text-sm font-medium text-soft">还没有内容</p>
              <p className="mt-2 text-xs text-muted">点右上角「新建内容」写下第一篇。</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {rows.map((row) => (
                <article key={row.id} className="glass-card flex flex-wrap items-center gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tag-pill tag-pill--static">
                        {row.kind === "essay" ? "随笔" : "文章"}
                      </span>
                      {row.draft && (
                        <span className="tag-pill tag-pill--static">草稿</span>
                      )}
                      <span className="font-mono text-[10px] text-muted">
                        {row.post_date.slice(0, 10)}
                      </span>
                    </div>
                    <h3 className="mt-2 truncate text-[15px] font-medium text-[color:var(--text)]">
                      {row.title}
                    </h3>
                    {row.tags.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {row.tags.map((tag) => (
                          <span key={tag} className="tag-pill tag-pill--static">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(row)}
                      className="btn-secondary text-xs"
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(row)}
                      className="btn-secondary text-xs"
                    >
                      删除
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
