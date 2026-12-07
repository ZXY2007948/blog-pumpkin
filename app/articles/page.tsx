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

/** 文章列表：静态导出，全部公开可读。 */
export default async function ArticlesPage() {
  const posts = await getAllPosts("article");

  return (
    <section className="page-top pb-20">
      <div className="container-page">
        <PageHeader
          eyebrow="Articles / 技术记录"
          title="把理解写下来"
          description="围绕大数据、Web 开发、JavaWeb 后端、计算机网络实操与竞赛复盘的技术记录。所有内容来自本地 Markdown。"
        >
          <div className="mt-7 flex flex-wrap gap-2">
            <span className="tag-pill tag-pill--static">{posts.length} 篇文章</span>
            <span className="tag-pill tag-pill--static">本地 Markdown</span>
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
