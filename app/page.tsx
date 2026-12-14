import Link from "next/link";
import LatestContent from "@/components/latest-content";
import LearningBoard from "@/components/learning-board";
import MusicPlayer from "@/components/music-player";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import {
  ArrowRightIcon,
  BookIcon,
  GithubIcon,
  MessageIcon,
  UserIcon,
} from "@/components/ui/icons";
import { getLatestPosts } from "@/lib/posts";
import { SITE } from "@/lib/site";

// 实时读取最新内容，后台改动后前台立即生效。
export const dynamic = "force-dynamic";

/** 首页：公开访问。最新文章 / 随笔的点击权限在客户端拦截。 */
export default async function HomePage() {
  const [articles, essays] = await Promise.all([
    getLatestPosts("article", 3),
    getLatestPosts("essay", 3),
  ]);

  return (
    <>
      {/* ==================== Hero ==================== */}
      <section className="hero-shell relative overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40">
        <div className="hero-glow hero-glow--one" aria-hidden="true" />
        <div className="hero-glow hero-glow--two" aria-hidden="true" />

        <div className="container-page relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div>
              <div className="animate-fade-up">
                <p className="eyebrow eyebrow-dot">
                  Personal archive
                  <span className="ml-2 font-mono text-[9px] text-muted">/ 2026</span>
                </p>
              </div>

              <h1 className="mt-6 animate-fade-up text-[64px] font-semibold leading-[0.95] tracking-[-0.04em] text-[color:var(--text)] [animation-delay:80ms] sm:text-[92px] lg:text-[108px]">
                <span className="text-ice-gradient">南瓜派</span>
              </h1>

              <p className="mt-6 max-w-xl animate-fade-up text-sm leading-7 text-soft [animation-delay:150ms] sm:text-[15px]">
                {SITE.subtitle}
              </p>

              <div className="mt-8 flex animate-fade-up items-center gap-4 [animation-delay:210ms]">
                <span className="h-px w-10 bg-gradient-to-r from-ice-400/70 to-transparent" />
                <p className="text-sm font-medium tracking-[0.16em] text-accent">
                  {SITE.slogan}
                </p>
              </div>

              <p className="mt-6 max-w-lg animate-fade-up text-[13px] leading-7 text-muted [animation-delay:260ms]">
                这里记录大数据课程、Web 开发、计算机网络与技术竞赛的学习过程。
                不追求热闹，只把每一步走稳，把想明白的事情写清楚。
              </p>

              <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:320ms]">
                <Link href="/articles" className="btn-primary">
                  <BookIcon className="h-4 w-4" />
                  阅读文章
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
                <Link href="/about" className="btn-secondary">
                  <UserIcon className="h-4 w-4" />
                  关于我
                </Link>
                <a
                  href={SITE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost text-xs"
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub
                </a>
              </div>

              <div className="mt-8 animate-fade-up [animation-delay:360ms]">
                <div className="hero-tag-row">
                  <span className="hero-tag">Big Data</span>
                  <span className="hero-tag">Web Development</span>
                  <span className="hero-tag">Computer Network</span>
                  <span className="hero-tag">Learning Notes</span>
                </div>
              </div>

              <div className="mt-10 flex animate-fade-up flex-wrap gap-x-6 gap-y-2 border-t border-[color:var(--border)] pt-5 text-[10px] uppercase tracking-[0.18em] text-muted [animation-delay:380ms]">
                <span>大数据专业在读</span>
                <span>Data / Web / Network</span>
                <span>Learning in public</span>
              </div>
            </div>

            {/* 右侧装饰面板：不承载关键信息，移动端隐藏 */}
            <div className="relative hidden lg:block">
              <div className="hero-crystal absolute left-1/2 top-1/2 h-[430px] w-[380px] -translate-x-1/2 -translate-y-1/2 opacity-70" />
              <div className="relative mx-auto max-w-[360px] animate-slow-float">
                <div className="glass-card hero-profile-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                      System / Personal
                    </span>
                    <span className="flex items-center gap-1.5 text-[9px] text-accent">
                      <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-cyan-400" />
                      ONLINE
                    </span>
                  </div>

                  <div className="mt-7 flex items-center gap-3">
                    <Link
                      href="/admin"
                      aria-label="后台管理"
                      title="后台管理"
                      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-ice-300/20 bg-ice-400/[0.07] transition-transform duration-300 hover:-rotate-6"
                    >
                      <img
                        src="/avatar.jpg"
                        alt="南瓜派头像"
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div>
                      <p className="text-sm font-semibold text-[color:var(--text)]">
                        {SITE.name}
                      </p>
                      <p className="text-[10px] text-muted">
                        {SITE.realName} / Big Data Student
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-2">
                    <div className="hero-stat-chip">
                      <strong>{articles.length + essays.length}</strong>
                      <span>Notes</span>
                    </div>
                    <div className="hero-stat-chip">
                      <strong>6</strong>
                      <span>Honors</span>
                    </div>
                    <div className="hero-stat-chip">
                      <strong>2026</strong>
                      <span>Archive</span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    {[
                      ["Focus", "大数据 · Web 开发"],
                      ["Currently", "课程 / 二级 / 四级"],
                      ["Mindset", "认真、踏实、不找借口"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-4 border-b border-[color:var(--border)] pb-3 text-[11px] last:border-0 last:pb-0"
                      >
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                          {label}
                        </span>
                        <span className="text-right text-soft">{value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-[10px] text-muted">
                      <MessageIcon className="h-3.5 w-3.5" />
                      留言板
                    </span>
                    <Link
                      href="/guestbook"
                      className="text-[10px] font-medium text-accent hover:opacity-80"
                    >
                      去说点什么 →
                    </Link>
                  </div>
                </div>

                <div className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-3 py-1.5 backdrop-blur">
                  <span className="h-1 w-1 rounded-full bg-cyan-400" />
                  <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
                    Built with Next.js · Vercel
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 最新内容 ==================== */}
      <LatestContent articles={articles} essays={essays} />

      {/* ==================== 学习看板 + 音乐 ==================== */}
      <section className="container-page mt-20 sm:mt-24">
        <SectionHeading
          eyebrow="Daily rhythm"
          title="学习的节奏"
          description="用一块看板提醒自己保持进度，用一点背景音让书桌安静下来。"
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-5">
          <Reveal className="lg:col-span-3" delay={1}>
            <LearningBoard />
          </Reveal>
          <Reveal className="lg:col-span-2" delay={2}>
            <MusicPlayer />
          </Reveal>
        </div>
      </section>

      {/* ==================== 底部引导 ==================== */}
      <section className="container-page mt-20 sm:mt-24">
        <Reveal>
          <div className="glass-card relative overflow-hidden px-7 py-10 sm:px-10 sm:py-12">
            <div
              className="hero-crystal pointer-events-none absolute -right-12 -top-24 h-72 w-72 opacity-40"
              aria-hidden="true"
            />
            <div className="relative max-w-2xl">
              <p className="eyebrow eyebrow-dot">Keep in touch</p>
              <h2 className="mt-4 text-balance text-2xl font-semibold tracking-tight text-[color:var(--text)] sm:text-3xl">
                如果你也在学习这些内容，欢迎留下一点痕迹。
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                留言板随时开放，不需要 GitHub 登录。问题、建议、一起学习的招呼，都可以。
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/guestbook" className="btn-primary">
                  <MessageIcon className="h-4 w-4" />
                  去留言板
                </Link>
                <Link href="/honors" className="btn-secondary">
                  看看荣誉
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
