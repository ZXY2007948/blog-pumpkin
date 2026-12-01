"use client";

import { useDeferredValue, useMemo, useState } from "react";
import PostCard from "@/components/post-card";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { ARTICLE_TAGS } from "@/lib/site";
import type { PostMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  posts: PostMeta[];
};

/**
 * 文章列表的本地筛选：
 * - 顶部标签筛选（保留全部 8 个分类，未发布显示 0）
 * - 标题 / 简介 / 标签本地搜索
 * - 不发起额外请求，切换即时生效
 */
export default function ArticlesExplorer({ posts }: Props) {
  const [selectedTag, setSelectedTag] = useState("全部");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const tagCounts = useMemo(() => {
    const counter = new Map<string, number>();
    posts.forEach((post) => {
      post.tags.forEach((tag) => counter.set(tag, (counter.get(tag) ?? 0) + 1));
    });
    return counter;
  }, [posts]);

  const extraTags = useMemo(
    () => Array.from(tagCounts.keys()).filter((tag) => !(ARTICLE_TAGS as readonly string[]).includes(tag)),
    [tagCounts],
  );

  const filtered = useMemo(() => {
    const keyword = deferredQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchTag = selectedTag === "全部" || post.tags.includes(selectedTag);
      const haystack = `${post.title} ${post.description} ${post.tags.join(" ")}`.toLowerCase();
      return matchTag && (!keyword || haystack.includes(keyword));
    });
  }, [posts, selectedTag, deferredQuery]);

  function clearFilters() {
    setSelectedTag("全部");
    setQuery("");
  }

  return (
    <div>
      <div className="glass-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索标题、简介或标签…"
              aria-label="搜索文章"
              className="field py-2.5 pl-11 pr-10 text-[13px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:text-ice-300"
                aria-label="清空搜索"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <p className="text-[11px] text-muted" aria-live="polite">
            共 <span className="font-mono text-ice-300">{filtered.length}</span> 篇
            {selectedTag !== "全部" && <span> · 标签「{selectedTag}」</span>}
            {query && <span> · 关键词「{query}」</span>}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[color:var(--border)] pt-5">
          <button
            type="button"
            onClick={() => setSelectedTag("全部")}
            className={cn("tag-pill", selectedTag === "全部" && "tag-pill--active")}
            aria-pressed={selectedTag === "全部"}
          >
            全部
            <span className="opacity-60">{posts.length}</span>
          </button>
          {ARTICLE_TAGS.map((tag) => {
            const count = tagCounts.get(tag) ?? 0;
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={cn("tag-pill", isActive && "tag-pill--active")}
                aria-pressed={isActive}
              >
                {tag}
                {tag === "影像创作" && count === 0 && (
                  <span className="text-[8px] opacity-60">待开启</span>
                )}
                <span className="opacity-60">{count}</span>
              </button>
            );
          })}
          {extraTags.map((tag) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={cn("tag-pill", isActive && "tag-pill--active")}
                aria-pressed={isActive}
              >
                {tag}
                <span className="opacity-60">{tagCounts.get(tag)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post, index) => (
            <PostCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      ) : (
        <div className="mt-6 glass-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <SearchIcon className="h-8 w-8 text-ice-300/40" />
          <p className="mt-4 text-sm font-medium text-soft">没有找到匹配的文章</p>
          <p className="mt-2 text-xs text-muted">换一个关键词，或清除筛选条件再试一次。</p>
          <button type="button" onClick={clearFilters} className="btn-secondary mt-5 text-xs">
            清除筛选
          </button>
        </div>
      )}
    </div>
  );
}
