import type { Metadata } from "next";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import {
  AwardIcon,
  BadgeIcon,
  ShieldIcon,
  TrophyIcon,
} from "@/components/ui/icons";
import { HONORS, type HonorIcon } from "@/lib/honors";

export const metadata: Metadata = {
  title: "荣誉",
  description: "南瓜派的竞赛荣誉与技能证书记录。",
};

const ICONS: Record<HonorIcon, typeof TrophyIcon> = {
  trophy: TrophyIcon,
  award: AwardIcon,
  badge: BadgeIcon,
  shield: ShieldIcon,
};

/** 荣誉页：公开访问，时间线卡片布局。 */
export default function HonorsPage() {
  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Honors & Certificates"
          title="把每一次认真，留下一枚坐标"
          description="奖项是阶段性的注脚，不是终点。这里记录已经完成的事，也提醒自己继续保持踏实。"
        >
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            {[
              { value: String(HONORS.length).padStart(2, "0"), label: "已收录荣誉" },
              { value: "01", label: "省级一等奖" },
              { value: String(HONORS.length - 1).padStart(2, "0"), label: "证书与竞赛" },
            ].map((item) => (
              <div
                key={item.label}
                className="frost-panel px-4 py-3.5 text-center sm:text-left"
              >
                <p className="font-mono text-xl font-semibold tracking-tight text-ice-300">
                  {item.value}
                </p>
                <p className="mt-1 text-[10px] text-muted">{item.label}</p>
              </div>
            ))}
          </div>
        </PageHeader>

        <div className="mt-12 max-w-4xl">
          <div className="timeline space-y-5 pl-10 sm:space-y-6 sm:pl-14">
            {HONORS.map((honor, index) => {
              const Icon = ICONS[honor.icon];
              return (
                <Reveal key={honor.id} delay={index < 3 ? (index as 0 | 1 | 2) : 0}>
                  <article className="relative">
                    <span className="timeline-node" aria-hidden="true" />
                    <div className="glass-card glass-card--hover p-6 sm:p-7">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-ice-300/20 bg-ice-400/[0.07] text-ice-300">
                            <Icon className="h-6 w-6" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                                {honor.category}
                              </span>
                              <span className="h-3 w-px bg-[color:var(--border-strong)]" />
                              <span className="text-[10px] text-muted">{honor.level}</span>
                            </div>
                            <h2 className="mt-2 text-xl font-semibold tracking-tight text-[color:var(--text)]">
                              {honor.title}
                            </h2>
                          </div>
                        </div>
                        <span className="shrink-0 self-start rounded-full border border-ice-300/20 bg-ice-400/[0.05] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ice-300/80">
                          No. {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <p className="mt-5 border-t border-[color:var(--border)] pt-4 text-[13px] leading-7 text-muted">
                        {honor.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}

            {/* 占位卡片：后续新增荣誉可以保留，也可以删除 */}
            <Reveal>
              <article className="relative">
                <span
                  className="timeline-node opacity-40"
                  style={{ borderStyle: "dashed" }}
                  aria-hidden="true"
                />
                <div className="rounded-card border border-dashed border-[color:var(--border-strong)] bg-[color:var(--surface-soft)] p-6 sm:p-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                    Next milestone
                  </p>
                  <p className="mt-2 text-sm font-medium text-soft">
                    下一枚坐标，留给正在准备中的证书与项目。
                  </p>
                  <p className="mt-2 text-xs leading-6 text-muted">
                    新增方式：编辑 lib/honors.ts 的 HONORS 数组，保存后重新部署。
                  </p>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
