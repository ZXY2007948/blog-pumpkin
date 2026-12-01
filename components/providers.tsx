"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

/**
 * 全局客户端 Provider。
 * SessionProvider 让导航、登录弹窗、留言板都能共享 GitHub 登录状态。
 */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
