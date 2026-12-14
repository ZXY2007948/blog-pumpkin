import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import {
  ArrowUpRightIcon,
  BookIcon,
  ChartIcon,
  FeatherIcon,
  GithubIcon,
  MailIcon,
  MessageIcon,
  TagIcon,
  TrophyIcon,
} from "@/components/ui/icons";
import MusicPlayer from "@/components/music-player";
import { CURRENT_FOCUS, FUTURE_PLANS, SITE } from "@/lib/site";
import { getAllPosts, getTagCounts } from "@/lib/posts";
import { HONORS } from "@/lib/honors";

export const metadata: Metadata = {
  title: "关于我",
  description: "南瓜派，本名赵炫毅，大数据专业在读学生。",
};

// 实时读取文章 / 标签统计，后台改动后数字立即更新。
export const dynamic = "force-dynamic";

/** 关于我：三栏式布局，参考左侧个人卡、中间正文、右侧信息栏。 */
export default async function AboutPage() {
  const [articles, essays, tagCounts] = await Promise.all([
    getAllPosts("article"),
    getAllPosts("essay"),
    getTagCounts(),
  ]);

  const totalPosts = articles.length + essays.length;
  const totalWords = [...articles, ...essays].reduce((sum, post) => {
    const excerpt = post.description ?? "";
    return sum + excerpt.length;
  }, 0);

  const profileLinks = [
    { label: "GitHub", href: SITE.github, icon: GithubIcon },
    { label: "邮箱", href: `mailto:${SITE.email}`, icon: MailIcon },
    { label: "留言板", href: "/guestbook", icon: MessageIcon },
  ];

  const stats = [
    { label: "文章", value: String(articles.length), icon: BookIconFallback },
    { label: "随笔", value: String(essays.length), icon: FeatherIconFallback },
    { label: "标签", value: String(tagCounts.length), icon: TagIconFallback },
    { label: "荣誉", value: String(HONORS.length), icon: TrophyIconFallback },
    { label: "总笔记", value: String(totalPosts), icon: NoteIconFallback },
    { label: "简介字数", value: `${totalWords}`, icon: ChartIconFallback },
  ];

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="About / 关于"
          title="安静做事，认真生活"
          description="关于南瓜派，也关于一个还在不断学习的大数据专业学生。"
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)_280px]">
          {/* 左侧：个人卡片 + 留言 */}
          <aside className="flex flex-col gap-5">
            <Reveal>
              <article className="glass-card panel-atmosphere relative overflow-hidden p-6 text-center">
                <Link
                  href="/admin"
                  aria-label="后台管理"
                  title="后台管理"
                  className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border border-ice-300/20 bg-ice-400/[0.07] shadow-glow transition-transform duration-300 hover:-rotate-6"
                >
                  <img
                    src="/avatar.jpg"
                    alt="南瓜派头像"
                    className="h-full w-full object-cover"
                  />
                </Link>
                <p className="mt-4 text-lg font-semibold tracking-tight text-[color:var(--text)]">
                  {SITE.name}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Hello, I&apos;m {SITE.name}
                </p>
                <p className="mt-2 text-xs leading-5 text-soft">
                  {SITE.realName} / Big Data Student
                </p>

                <div className="mt-5 flex items-center justify-center gap-2">
                  {profileLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="icon-btn h-9 w-9"
                      aria-label={link.label}
                      title={link.label}
                    >
                      <link.icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </article>
            </Reveal>

            <Reveal delay={1}>
              <article className="frost-panel p-5">
                <p className="eyebrow eyebrow-dot">Message</p>
                <p className="mt-3 text-sm leading-7 text-soft">
                  想交流学习、竞赛或技术问题，可以去留言板留下想法。
                </p>
                <Link
                  href="/guestbook"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80"
                >
                  去留言板
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </Link>
              </article>
            </Reveal>

            <Reveal delay={2} className="flex-1">
              <div className="flex h-full">
                <MusicPlayer />
              </div>
            </Reveal>
          </aside>

          {/* 中间：正文内容 */}
          <div className="min-w-0 space-y-5">
            <Reveal>
              <article className="glass-card panel-atmosphere relative overflow-hidden p-7 sm:p-9">
                <div className="relative">
                  <h2 className="text-2xl font-semibold tracking-tight text-[color:var(--text)]">
                    关于我 / About Me
                  </h2>
                  <div className="mt-5 space-y-4 text-[14.5px] leading-8 text-soft">
                    <p>
                      我是南瓜派，本名赵炫毅，目前就读大数据专业。平时主要学习
                      Web 开发、计算机网络、Hadoop 与 SQL
                      数据分析。我更偏向动手实践，也会把练习中遇到的问题和总结记录到博客里。
                    </p>
                    <p>
                      我性格偏安静，人多的场合话不多，熟悉之后也能放开交流。学习和做事时习惯踏实推进，不弄虚作假，也尽量不找借口。
                    </p>
                    <p>
                      省赛备赛让我收获很多：和队友一起打磨方案、调试问题，在分工配合中学会沟通补位，也一起顶住压力、互相启发。这段经历让我明白，团队协作不是简单分完任务，而是在彼此卡住时向前一步。
                    </p>
                    <p>课余我喜欢打羽毛球，也常听薛之谦的歌；有空时会看看书，偶尔玩会儿游戏放松。</p>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-2 border-t border-[color:var(--border)] pt-6">
                    {["大数据", "Web 开发", "计算机网络", "Hadoop", "SQL", "羽毛球"].map(
                      (tag) => (
                        <span key={tag} className="tag-pill tag-pill--static">
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal delay={1}>
              <article className="glass-card panel-atmosphere relative overflow-hidden p-7 sm:p-9">
                <h2 className="text-xl font-semibold tracking-tight text-[color:var(--text)]">
                  当前进行
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {CURRENT_FOCUS.map((item, index) => (
                    <div key={item.title} className="frost-panel p-5">
                      <span className="font-mono text-[10px] text-ice-300/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-3 text-sm font-semibold leading-6 text-[color:var(--text)]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-muted">{item.note}</p>
                    </div>
                  ))}
                </div>

                <h2 className="mt-9 text-xl font-semibold tracking-tight text-[color:var(--text)]">
                  后续计划
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {FUTURE_PLANS.map((item, index) => (
                    <div key={item.title} className="frost-panel p-5">
                      <span className="font-mono text-[10px] text-muted">
                        PLAN / {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-3 text-sm font-semibold leading-6 text-soft">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-muted">{item.note}</p>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>

          {/* 右侧：站点统计 + 站点信息 */}
          <aside className="flex flex-col gap-5">
            <Reveal delay={1}>
              <article className="glass-card panel-atmosphere relative overflow-hidden p-6">
                <p className="eyebrow eyebrow-dot">Stats / 站点统计</p>
                <div className="mt-5 space-y-3">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center justify-between gap-3 border-b border-[color:var(--border)] pb-3 text-xs last:border-0 last:pb-0"
                    >
                      <span className="flex items-center gap-2 text-muted">
                        <stat.icon className="h-3.5 w-3.5 text-ice-300/70" />
                        {stat.label}
                      </span>
                      <span className="font-mono font-semibold text-[color:var(--text)]">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            <Reveal delay={2}>
              <article className="glass-card panel-atmosphere relative overflow-hidden p-6">
                <p className="eyebrow eyebrow-dot">Info / 站点信息</p>
                <div className="mt-5 space-y-3 text-xs leading-6 text-soft">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">方向</span>
                    <span className="text-right">大数据 · Web</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">近期</span>
                    <span className="text-right">课程 / 二级 / 四级</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">状态</span>
                    <span className="text-right">持续学习中</span>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-ice-300/15 bg-ice-400/[0.04] p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ice-300/80">
                    Personal motto
                  </p>
                  <p className="mt-2 text-sm leading-6 text-soft">
                    相信奇迹的人，本身就和奇迹一样了不起。
                  </p>
                </div>
              </article>
            </Reveal>

            <Reveal delay={3} className="flex-1">
              <article className="glass-card panel-atmosphere relative flex h-full flex-col overflow-hidden p-6">
                <p className="eyebrow eyebrow-dot">Moment / 日常片段</p>
                <div className="mt-4 grid flex-1 grid-cols-2 gap-3">
                  <div className="cover-art cover-art--steel aspect-[4/3] rounded-2xl" />
                  <div className="cover-art cover-art--teal aspect-[4/3] rounded-2xl" />
                </div>
                <p className="mt-4 text-[11px] leading-5 text-muted">
                  后续可以替换成羽毛球、自习室或竞赛现场的照片，这里先保留冷色氛围占位。
                </p>
              </article>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* 本地图标回退，避免额外引入不存在的导出。 */
function BookIconFallback(props: { className?: string }) {
  return <BookIcon className={props.className} />;
}
function FeatherIconFallback(props: { className?: string }) {
  return <FeatherIcon className={props.className} />;
}
function TagIconFallback(props: { className?: string }) {
  return <TagIcon className={props.className} />;
}
function TrophyIconFallback(props: { className?: string }) {
  return <TrophyIcon className={props.className} />;
}
function NoteIconFallback(props: { className?: string }) {
  return <MessageIcon className={props.className} />;
}
function ChartIconFallback(props: { className?: string }) {
  return <ChartIcon className={props.className} />;
}
