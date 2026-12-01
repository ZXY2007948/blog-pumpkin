import type { Metadata } from "next";
import AuthGate from "@/components/auth-gate";
import GuestbookBoard from "@/components/guestbook-board";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import { getCurrentSession } from "@/lib/auth";
import { getGuestbookMessages } from "@/lib/guestbook";
import { isKvConfigured } from "@/lib/kv";
import type { GuestbookMessage } from "@/lib/types";

export const metadata: Metadata = {
  title: "留言板",
  description: "登录后在南瓜派的留言板留下你的想法。",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * 留言板：必须 GitHub 登录。
 * 未登录时连同留言数据都不会被读取和渲染。
 */
export default async function GuestbookPage() {
  const session = await getCurrentSession();
  if (!session) {
    return (
      <AuthGate
        pageName="留言板"
        callbackUrl="/guestbook"
        description="留言板仅对已登录的 GitHub 用户开放，登录后才能查看和参与互动。"
      />
    );
  }

  let messages: GuestbookMessage[] = [];
  let storageAvailable = isKvConfigured;
  if (isKvConfigured) {
    try {
      messages = await getGuestbookMessages(session.user.id || session.user.login);
    } catch {
      storageAvailable = false;
    }
  }

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Guestbook / 留言板"
          title="留下一点回声"
          description="不用准备漂亮的开场白。可以聊学习、技术、羽毛球，也可以只是打个招呼。登录后才能看到留言并参与互动。"
        >
          <div className="mt-7 flex flex-wrap gap-2">
            <span className="tag-pill tag-pill--static">{messages.length} 条留言</span>
            <span className="tag-pill tag-pill--static">GitHub 登录可见</span>
            <span className="tag-pill tag-pill--static">
              {storageAvailable ? "Vercel KV 已连接" : "存储未连接"}
            </span>
          </div>
        </PageHeader>

        <Reveal>
          <GuestbookBoard
            initialMessages={messages}
            storageAvailable={storageAvailable}
          />
        </Reveal>
      </div>
    </section>
  );
}
