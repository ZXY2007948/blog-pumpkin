import type { Metadata } from "next";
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
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "统计",
  description: "南瓜派博客的文章、随笔、留言与标签统计。",
};

// 留言数来自 KV，需要每次请求读取最新值。
export const dynamic = "force-dynamic";

const STAT_CARDS = [
  {
    key: "articleCount" as const,
    label: "技术文章",
    unit: "篇",
    icon: BookIcon,
  },
  {
    key: "essayCount" as const,
    label: "随笔",
    unit: "篇",
    icon: FeatherIcon,
  },
  {
    key: "messageCount" as const,
    label: "留言",
    unit: "条",
    icon: MessageIcon,
  },
  {
    key: "totalTags" as const,
    label: "使用标签",
    unit: "个",
    icon: TagIcon,
  },
];

export default async function StatsPage() {
  const stats = await getSiteStats();

  // 固定展示 8 个分类，尚未使用的分类保留 0 值，方便看出内容分布。
  const countMap = new Map(stats.tagCounts.map((item) => [item.tag, item.count]));
  const displayTags = [
    ...ARTICLE_TAGS.map((tag) => ({ tag, count: countMap.get(tag) ?? 0 })),
    ...stats.tagCounts.filter(
      (item) => !(ARTICLE_TAGS as readonly string[]).includes(item.tag),
    ),
  ];
  const maxTagCount = Math.max(1, ...displayTags.map((item) => item.count));
  const maxMonthCount = Math.max(1, ...stats.monthlyCounts.map((item) => item.count));
  const totalPosts = stats.articleCount + stats.essayCount;
  const articlePercent = totalPosts ? Math.round((stats.articleCount / totalPosts) * 100) : 0;
  const essayPercent = totalPosts ? 100 - articlePercent : 0;

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Analytics / 数据"
          title="一些安静增长的数字"
          description="文章与随笔数量直接读取本地 Markdown，留言数读取 Vercel KV。数据不用于比较，只用于记录。"
        >
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-3 py-1.5 text-[10px] text-muted">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                stats.kvAvailable
                  ? "bg-cyan-400 shadow-[0_0_8px_rgba(94,230,221,0.8)]"
                  : "bg-steel-500",
              )}
            />
            {stats.kvAvailable ? "Vercel KV 已连接" : "Vercel KV 未连接，留言统计暂为 0"}
          </div>
        </PageHeader>

        {/* 数字卡片 */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STAT_CARDS.map((card, index) => {
            const Icon = card.icon;
            const value = stats[card.key];
            return (
              <Reveal key={card.key} delay={index as 0 | 1 | 2 | 3}>
                <article className="glass-card glass-card--hover h-full p-5 sm:p-6">
                  <div className="flex items-start justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-ice-300/15 bg-ice-400/[0.06] text-ice-300">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-6 font-mono text-4xl font-semibold tracking-tight text-[color:var(--text)]">
                    {value}
                    <span className="ml-1 text-xs font-normal text-muted">{card.unit}</span>
                  </p>
                  <p className="mt-1.5 text-[11px] text-muted">{card.label}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          {/* 标签统计 */}
          <Reveal className="lg:col-span-3">
            <section className="glass-card h-full p-6 sm:p-7" aria-labelledby="tag-chart-title">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow eyebrow-dot">Tag distribution</p>
                  <h2
                    id="tag-chart-title"
                    className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                  >
                    标签分布
                  </h2>
                </div>
                <TagIcon className="h-5 w-5 text-ice-300/60" />
              </div>

              <div className="mt-6 space-y-4" role="img" aria-label="各标签的内容数量">
                {displayTags.map((item) => (
                  <div key={item.tag}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-soft">{item.tag}</span>
                        {item.tag === "影像创作" && (
                          <span className="shrink-0 rounded-full border border-[color:var(--border)] px-1.5 py-0.5 text-[8px] text-muted">
                            待开启
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-muted">{item.count}</span>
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
            </section>
          </Reveal>

          {/* 内容构成 */}
          <Reveal className="lg:col-span-2" delay={1}>
            <section
              className="glass-card flex h-full flex-col p-6 sm:p-7"
              aria-labelledby="composition-title"
            >
              <div>
                <p className="eyebrow eyebrow-dot">Composition</p>
                <h2
                  id="composition-title"
                  className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                >
                  内容构成
                </h2>
              </div>

              <div className="my-7 flex flex-1 items-center justify-center">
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
                    <span className="mt-1 text-[9px] uppercase tracking-[0.18em] text-muted">
                      Total posts
                    </span>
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
                    {stats.articleCount} · {articlePercent}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    随笔
                  </span>
                  <span className="font-mono text-soft">
                    {stats.essayCount} · {essayPercent}%
                  </span>
                </div>
              </div>
            </section>
          </Reveal>
        </div>

        {/* 月度写作 + 阅读时长 */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <Reveal className="lg:col-span-3" delay={1}>
            <section className="glass-card h-full p-6 sm:p-7" aria-labelledby="monthly-title">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow eyebrow-dot">Monthly output</p>
                  <h2
                    id="monthly-title"
                    className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                  >
                    月度更新
                  </h2>
                </div>
                <ChartIcon className="h-5 w-5 text-ice-300/60" />
              </div>

              {stats.monthlyCounts.length > 0 ? (
                <div
                  className="mt-7 flex h-44 items-end gap-2 sm:gap-4"
                  role="img"
                  aria-label="按月统计的内容更新数量"
                >
                  {stats.monthlyCounts.map((item) => (
                    <div key={item.month} className="group flex h-full flex-1 flex-col justify-end">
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
                        {item.month.replace("-", ".")}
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

          <Reveal className="lg:col-span-2" delay={2}>
            <section className="glass-card h-full p-6 sm:p-7" aria-labelledby="reading-title">
              <div>
                <p className="eyebrow eyebrow-dot">Reading time</p>
                <h2
                  id="reading-title"
                  className="mt-2.5 text-lg font-semibold tracking-tight text-[color:var(--text)]"
                >
                  阅读体量
                </h2>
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
                  <p className="mt-1 text-[10px] text-muted">全部内容累计估算阅读时长</p>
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
                  <span className="text-muted">内容总量</span>
                  <span className="font-mono text-soft">{totalPosts} 篇</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">留言互动</span>
                  <span className="font-mono text-soft">{stats.messageCount} 条</span>
                </div>
              </div>
            </section>
          </Reveal>
        </div>

        <p className="mt-8 text-center text-[10px] leading-5 text-muted">
          阅读时长按中文 360 字/分钟、英文 220 词/分钟粗略估算；数据随内容更新自动变化。
        </p>
      </div>
    </section>
  );
}
