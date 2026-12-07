import type { Metadata } from "next";
import GuestbookBoard from "@/components/guestbook-board";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import { guestbookStoreConfigured, type GuestbookRow } from "@/lib/guestbook-store";

export const metadata: Metadata = {
  title: "留言板",
  description: "在南瓜派的留言板留下你的想法、学习问题或一句招呼。",
  robots: { index: true, follow: true },
};

/**
 * 静态导出时不在构建期读取数据库，留言列表由浏览器端在页面加载后拉取，
 * 避免头部留言数量在构建后过期。
 */
export default function GuestbookPage() {
  const messages: GuestbookRow[] = [];

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Guestbook / 留言板"
          title="留下一点回声"
          description="雪落下来是没有声音的，话可以说得很慢。写学习，写代码，写一场打到天黑才收拍的球，或者只留一个名字。不必斟酌措辞，能读到这里，已经算是照面。"
        >
          <div className="mt-7 flex flex-wrap gap-2">
            <span className="tag-pill tag-pill--static">公开留言</span>
            <span className="tag-pill tag-pill--static">无需登录</span>
            <span className="tag-pill tag-pill--static inline-flex items-center gap-2">
              <span
                className={
                  guestbookStoreConfigured
                    ? "h-1.5 w-1.5 rounded-full bg-[color:var(--accent)] shadow-[0_0_10px_var(--accent)]"
                    : "h-1.5 w-1.5 rounded-full bg-[color:var(--text-muted)]"
                }
                aria-hidden="true"
              />
              {guestbookStoreConfigured ? "数据库已连接" : "数据库待配置"}
            </span>
          </div>
        </PageHeader>

        <Reveal>
          <GuestbookBoard initialMessages={messages} />
        </Reveal>
      </div>
    </section>
  );
}
