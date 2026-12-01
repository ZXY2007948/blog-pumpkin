"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useState, type MouseEvent } from "react";
import LoginModal from "@/components/login-modal";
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
 * 未登录点击任意文章 / 随笔卡片时不跳转，而是弹出 GitHub 登录提示卡片。
 */
export default function LatestContent({ articles, essays }: Props) {
  const { status } = useSession();
  const [modal, setModal] = useState<{ open: boolean; callbackUrl: string }>({
    open: false,
    callbackUrl: "/articles",
  });

  const closeModal = useCallback(() => {
    setModal((current) => ({ ...current, open: false }));
  }, []);

  function intercept(post: PostMeta) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (status !== "unauthenticated") return;
      event.preventDefault();
      const section = post.kind === "essay" ? "essays" : "articles";
      setModal({
        open: true,
        callbackUrl: `/${section}/${post.slug}`,
      });
    };
  }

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
              <PostCard
                key={post.slug}
                post={post}
                index={index}
                onClick={intercept(post)}
              />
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
              <PostCard key={post.slug} post={post} index={index} onClick={intercept(post)} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[color:var(--border-strong)] p-10 text-center text-sm text-muted">
            还没有随笔，去 content/essays 写下第一条碎碎念吧。
          </div>
        )}
      </section>

      <LoginModal
        open={modal.open}
        onClose={closeModal}
        callbackUrl={modal.callbackUrl}
      />
    </>
  );
}
