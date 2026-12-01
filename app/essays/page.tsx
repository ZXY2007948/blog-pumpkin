import type { Metadata } from "next";
import AuthGate from "@/components/auth-gate";
import EssaysExplorer from "@/components/essays-explorer";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import { getCurrentSession } from "@/lib/auth";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "随笔",
  description: "南瓜派的碎碎念、学习感悟与生活记录。",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** 随笔列表：必须 GitHub 登录。 */
export default async function EssaysPage() {
  const session = await getCurrentSession();
  if (!session) {
    return (
      <AuthGate
        pageName="随笔"
        callbackUrl="/essays"
        description="随笔是更私人的记录，仅对已登录的 GitHub 用户开放。"
      />
    );
  }

  const posts = await getAllPosts("essay");

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Essays / 碎碎念"
          title="有些话，不必写成教程"
          description="正式技术文章之外的片段：备赛心情、学习节奏、生活里的小事，以及暂时没有标准答案的思考。"
        >
          <div className="mt-7 flex flex-wrap gap-2">
            <span className="tag-pill tag-pill--static">{posts.length} 篇随笔</span>
            <span className="tag-pill tag-pill--static">偏私人记录</span>
            <span className="tag-pill tag-pill--static">登录可见</span>
          </div>
        </PageHeader>

        <Reveal>
          <EssaysExplorer posts={posts} />
        </Reveal>
      </div>
    </section>
  );
}
