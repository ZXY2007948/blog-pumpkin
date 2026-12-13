import type { Metadata } from "next";
import EssaysExplorer from "@/components/essays-explorer";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "随笔",
  description: "南瓜派的碎碎念、学习感悟与生活记录。",
  robots: { index: true, follow: true },
};

// 实时读取随笔列表，后台新增 / 删除后前台立即生效。
export const dynamic = "force-dynamic";

/** 随笔列表：从 Supabase 读取已发布内容，全部公开可读。 */
export default async function EssaysPage() {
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
            <span className="tag-pill tag-pill--static">公开阅读</span>
          </div>
        </PageHeader>

        <Reveal>
          <EssaysExplorer posts={posts} />
        </Reveal>
      </div>
    </section>
  );
}
