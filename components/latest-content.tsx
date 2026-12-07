import Link from "next/link";
import PostCard from "@/components/post-card";
import SectionHeading from "@/components/section-heading";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { PostMeta } from "@/lib/types";

type Props = {
  articles: PostMeta[];
  essays: PostMeta[];
};

/**
 * 首页最新内容预览。
 * 纯静态展示，点击直接进入详情：不依赖任何登录状态。
 */
export default function LatestContent({ articles, essays }: Props) {
  return (
    <>
      <section className="container-page mt-20 sm:mt-28" aria-labelledby="latest-articles-title">
        <SectionHeading
          titleId="latest-articles-title"
          eyebrow="Latest writing"
          title="最新文章"
          description="把学习过程中的理解、动手记录与踩坑复盘写下来，让知识留下可回看的路径。"
          action={
            <Link href="/articles" className="btn-secondary text-xs">
              全部文章
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          }
        />

        {articles.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((post, index) => (
              <PostCard key={post.slug} post={post} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[color:var(--border-strong)] p-10 text-center text-sm text-muted">
            还没有文章，去 content/articles 添加第一篇 Markdown 吧。
          </div>
        )}
      </section>

      <section className="container-page mt-20 sm:mt-24" aria-labelledby="latest-essays-title">
        <SectionHeading
          titleId="latest-essays-title"
          eyebrow="Quiet notes"
          title="最近随笔"
          description="正式技术文章之外的碎片：备赛心情、学习节奏，以及一些没有标准答案的思考。"
          action={
            <Link href="/essays" className="btn-secondary text-xs">
              全部随笔
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          }
        />

        {essays.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {essays.map((post, index) => (
              <PostCard key={post.slug} post={post} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[color:var(--border-strong)] p-10 text-center text-sm text-muted">
            还没有随笔，去 content/essays 写下第一条碎碎念吧。
          </div>
        )}
      </section>
    </>
  );
}
