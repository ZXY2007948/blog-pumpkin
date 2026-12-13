import type { Metadata } from "next";
import ArticlesExplorer from "@/components/articles-explorer";
import PageHeader from "@/components/page-header";
import Reveal from "@/components/reveal";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "文章",
  description: "大数据、Web 开发、计算机网络与技术学习文章。",
  robots: { index: true, follow: true },
};

// 实时读取文章列表，后台新增 / 删除后前台立即生效。
export const dynamic = "force-dynamic";

/** 文章列表：从 Supabase 读取已发布内容，全部公开可读。 */
export default async function ArticlesPage() {
  const posts = await getAllPosts("article");

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Articles / 技术记录"
          title="把理解写下来"
          description="围绕大数据、Web 开发、JavaWeb 后端、计算机网络实操与竞赛复盘的技术记录。"
        >
          <div className="mt-7 flex flex-wrap gap-2">
            <span className="tag-pill tag-pill--static">{posts.length} 篇文章</span>
            <span className="tag-pill tag-pill--static">在线收录</span>
            <span className="tag-pill tag-pill--static">公开阅读</span>
          </div>
        </PageHeader>

        <Reveal>
          <ArticlesExplorer posts={posts} />
        </Reveal>
      </div>
    </section>
  );
}
