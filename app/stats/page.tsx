import type { Metadata } from "next";
import Link from "next/link";
import MessageCounter from "@/components/message-counter";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import {
  BookIcon,
  ChartIcon,
  ClockIcon,
  FeatherIcon,
  MessageIcon,
  TagIcon,
} from "@/components/ui/icons";
import { getSiteStats } from "@/lib/stats";
import { ARTICLE_TAGS } from "@/lib/site";

export const metadata: Metadata = {
  title: "统计",
  description: "写过的东西数一数：文章、随笔、标签，还有这些字大概要读多久。",
};

// 实时统计库内已发布内容，后台改动后数字立即更新。
export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const stats = await getSiteStats();

  const countMap = new Map(stats.tagCounts.map((item) => [item.tag, item.count]));
  const usedTags = stats.tagCounts
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  const pendingTags = ARTICLE_TAGS.filter((tag) => !(countMap.get(tag) ?? 0));
  const maxTagCount = Math.max(1, ...usedTags.map((item) => item.count));
  const maxMonthCount = Math.max(1, ...stats.monthlyCounts.map((item) => item.count));

  const totalPosts = stats.articleCount + stats.essayCount;
  const articlePercent = totalPosts ? Math.round((stats.articleCount / totalPosts) * 100) : 0;
  const essayPercent = totalPosts ? 100 - articlePercent : 0;

  const today = new Date();
  const builtOn = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(
    today.getDate(),
  ).padStart(2, "0")}`;

  const cards = [
    {
      key: "article",
      label: "技术文章",
      unit: "篇",
      hint: "老老实实照着做过的那种",
      icon: BookIcon,
      value: stats.articleCount,
    },
    {
      key: "essay",
      label: "随笔",
      unit: "篇",
      hint: "没什么结论，想到就写",
      icon: FeatherIcon,
      value: stats.essayCount,
    },
    {
      key: "message",
      label: "留言",
      unit: "条",
      hint: "来的人顺手留的话",
      icon: MessageIcon,
      value: null,
    },
    {
      key: "tag",
      label: "标签",
      unit: "个",
      hint: "随手打的分类，翻的时候好找",
      icon: TagIcon,
      value: stats.totalTags,
    },
  ];

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="数据 / Stats"
          title="写到今天，攒下这些"
          description="没有什么大道理，就是把自己写过的东西数一数。过一阵回头看，大概能看出这段时间在琢磨什么。"
        >
          <div className="mt-6 flex flex-wrap items-center gap-2 text-[10px] text-muted">
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-3 py-1.5">
              <span
                className={
                  stats.guestbookAvailable
                    ? "h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(94,230,221,0.8)]"
                    : "h-1.5 w-1.5 rounded-full bg-steel-500"
                }
              />
              {stats.guestbookAvailable ? "留言板开着，路过就留一句" : "留言板还没接上库"}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-3 py-1.5">
              数字停在 {builtOn}
            </span>
          </div>
        </PageHeader>

        {/* 四个基本数字：卡里直接写清这个数是什么意思 */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.key} delay={index as 0 | 1 | 2 | 3}>
                <article className="glass-card glass-card--hover flex h-full flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-ice-300/15 bg-ice-400/[0.06] text-ice-300">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-6 font-mono text-4xl font-semibold tracking-tight text-[color:var(--text)]">
                    {card.value === null ? <MessageCounter /> : card.value}
                    <span className="ml-1 text-xs font-normal text-muted">{card.unit}</span>
                  </p>
                  <p className="mt-1.5 text-[12px] font-medium text-soft">{card.label}</p>
                  <p className="mt-1 text-[10px] leading-4 text-muted">{card.hint}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          {/* 标签：说人话就是"内容都在写什么" */}
          <Reveal className="min-w-0 lg:col-span-3">
            <section className="glass-card h-full p-6 sm:p-7" aria-labelledby="tag-chart-title">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow eyebrow-dot">写的都是什么</p>
                  <h2
                    id="tag-chart-title"
                    className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                  >
                    写来写去，就这几类
                  </h2>
                  <p className="mt-1.5 text-[11px] leading-5 text-muted">
                    标签是我自己随手打的，数出来大概就是这些。
                  </p>
                </div>
                <TagIcon className="mt-1 h-5 w-5 shrink-0 text-ice-300/60" />
              </div>

              {usedTags.length > 0 ? (
                <div className="mt-6 space-y-4" role="img" aria-label="各标签的内容数量">
                  {usedTags.map((item) => (
                    <div key={item.tag}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
                        <span className="truncate text-soft">{item.tag}</span>
                        <span className="shrink-0 font-mono text-muted">
                          {item.count} 篇 ·{" "}
                          {totalPosts ? Math.round((item.count / totalPosts) * 100) : 0}%
                        </span>
                      </div>
                      <div className="stat-bar-track">
                        <div
                          className="stat-bar-fill transition-[width] duration-700"
                          style={{ width: `${(item.count / maxTagCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 flex h-40 items-center justify-center rounded-2xl border border-dashed border-[color:var(--border-strong)] text-xs text-muted">
                  还没有内容，等待第一篇。
                </div>
              )}

              {pendingTags.length > 0 && (
                <p className="mt-6 border-t border-[color:var(--border)] pt-4 text-[10px] leading-5 text-muted">
                  还有 {pendingTags.length} 个标签挂着没写：
                  {pendingTags.join("、")}。哪天写了，它就自己冒上来。
                </p>
              )}
            </section>
          </Reveal>

          {/* 内容构成：圆环表示文章和随笔的比例 */}
          <Reveal className="min-w-0 lg:col-span-2" delay={1}>
            <section
              className="glass-card flex h-full flex-col p-6 sm:p-7"
              aria-labelledby="composition-title"
            >
              <div>
                <p className="eyebrow eyebrow-dot">文章和随笔</p>
                <h2
                  id="composition-title"
                  className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                >
                  正经的多，还是碎碎念多
                </h2>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">
                  蓝的是技术文章，青的是随笔。
                </p>
              </div>

              <div className="my-6 flex flex-1 items-center justify-center">
                <div
                  className="relative h-40 w-40 rounded-full"
                  role="img"
                  aria-label={`技术文章 ${stats.articleCount} 篇，随笔 ${stats.essayCount} 篇`}
                  style={{
                    background: `conic-gradient(#5fcdf8 0 ${articlePercent}%, #5ee6dd ${articlePercent}% 100%)`,
                    boxShadow: "0 0 50px -18px rgba(95,205,248,0.45)",
                  }}
                >
                  <div className="absolute inset-[13px] flex flex-col items-center justify-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface-strong)] backdrop-blur">
                    <span className="font-mono text-3xl font-semibold text-[color:var(--text)]">
                      {totalPosts}
                    </span>
                    <span className="mt-1 text-[10px] text-muted">篇</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-[color:var(--border)] pt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-2 w-2 rounded-full bg-ice-400" />
                    技术文章
                  </span>
                  <span className="font-mono text-soft">
                    {stats.articleCount} 篇 · {articlePercent}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    随笔
                  </span>
                  <span className="font-mono text-soft">
                    {stats.essayCount} 篇 · {essayPercent}%
                  </span>
                </div>
              </div>
            </section>
          </Reveal>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          {/* 月度更新 */}
          <Reveal className="min-w-0 lg:col-span-3" delay={1}>
            <section className="glass-card h-full p-6 sm:p-7" aria-labelledby="monthly-title">
              <div className="flex items-start justify-between">
                <div>
                  <p className="eyebrow eyebrow-dot">每个月的节奏</p>
                  <h2
                    id="monthly-title"
                    className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                  >
                    哪个月写得多，哪个月断更
                  </h2>
                  <p className="mt-1.5 text-[11px] leading-5 text-muted">
                    下面一排是月份，柱子上面的数字是那个月写了几篇。
                  </p>
                </div>
                <ChartIcon className="mt-1 h-5 w-5 shrink-0 text-ice-300/60" />
              </div>

              {stats.monthlyCounts.length > 0 ? (
                <div
                  className="mt-7 flex h-44 items-end gap-2 sm:gap-4"
                  role="img"
                  aria-label="按月统计的内容更新数量"
                >
                  {stats.monthlyCounts.map((item) => (
                    <div
                      key={item.month}
                      className="group flex h-full min-w-0 flex-1 flex-col justify-end"
                    >
                      <span className="mb-2 text-center font-mono text-[10px] text-muted">
                        {item.count}
                      </span>
                      <div className="relative flex flex-1 items-end">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-ice-700/60 via-ice-500/70 to-cyan-300/90 shadow-[0_0_22px_-8px_rgba(95,205,248,0.55)] transition-all duration-500 group-hover:from-cyan-500/70"
                          style={{
                            height: `${Math.max(8, (item.count / maxMonthCount) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="mt-2 text-center font-mono text-[9px] text-muted">
                        <span className="sm:hidden">
                          {Number(item.month.slice(5))} 月
                        </span>
                        <span className="hidden sm:inline">
                          {item.month.replace("-", ".")}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-7 flex h-44 items-center justify-center rounded-2xl border border-dashed border-[color:var(--border-strong)] text-xs text-muted">
                  还没有内容，等待第一次更新。
                </div>
              )}
            </section>
          </Reveal>

          {/* 阅读时长：三个能直接读懂的结论 */}
          <Reveal className="min-w-0 lg:col-span-2" delay={2}>
            <section className="glass-card h-full p-6 sm:p-7" aria-labelledby="reading-title">
              <div>
                <p className="eyebrow eyebrow-dot">要读多久</p>
                <h2
                  id="reading-title"
                  className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                >
                  一口气读完，得花多久
                </h2>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">
                  按平常翻书的速度算的，别太当真。
                </p>
              </div>

              <div className="mt-7 flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-ice-300/15 bg-ice-400/[0.06] text-ice-300">
                  <ClockIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-3xl font-semibold tracking-tight text-[color:var(--text)]">
                    {stats.totalReadingMinutes}
                    <span className="ml-1 text-xs font-normal text-muted">分钟</span>
                  </p>
                  <p className="mt-1 text-[10px] text-muted">从头翻到尾，大概这个数</p>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-[color:var(--border)] pt-5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">平均每篇</span>
                  <span className="font-mono text-soft">
                    {stats.averageReadingMinutes} 分钟
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">最长的一篇</span>
                  <span className="font-mono text-soft">
                    {stats.longestReadingMinutes} 分钟
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">一共</span>
                  <span className="font-mono text-soft">{totalPosts} 篇</span>
                </div>
              </div>

              <Link
                href="/guestbook"
                className="btn-secondary mt-6 w-full justify-center text-[11px]"
              >
                <MessageIcon className="h-3.5 w-3.5" />
                想说两句？去留言板
              </Link>
            </section>
          </Reveal>
        </div>

        <p className="mt-8 text-center text-[10px] leading-5 text-muted">
          字数按中文每分钟三百多字、英文两百多词估的，认真读还是一目十行，跟这个数没关系。
        </p>
      </div>
    </section>
  );
}
