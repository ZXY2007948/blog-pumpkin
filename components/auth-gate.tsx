import LoginCard from "@/components/login-card";
import type { ReactNode } from "react";

type Props = {
  pageName: string;
  callbackUrl: string;
  description?: string;
  children?: ReactNode;
};

/**
 * 受保护页面的服务端登录拦截视图。
 * 未登录时页面只渲染这张卡片，受保护正文不会进入 HTML。
 */
export default function AuthGate({
  pageName,
  callbackUrl,
  description,
  children,
}: Props) {
  return (
    <section className="page-top relative min-h-[calc(100vh-220px)] pb-20">
      <div className="container-page">
        <div className="mx-auto max-w-lg">
          <div className="mb-7 text-center">
            <p className="eyebrow eyebrow-dot justify-center">Protected / {pageName}</p>
            <p className="mt-4 text-xs leading-6 text-muted">
              {description || "这里存放需要登录后阅读的内容。"}
            </p>
          </div>
          <LoginCard callbackUrl={callbackUrl} showBackHome />
          <p className="mt-5 text-center text-[10px] tracking-wide text-muted">
            登录完成后会自动回到你刚才访问的页面
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}
