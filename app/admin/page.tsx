import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import AdminLogin from "@/components/admin/admin-login";
import AdminPanel from "@/components/admin/admin-panel";

export const metadata: Metadata = {
  title: "后台管理",
  description: "南瓜派博客后台，仅管理员可访问。",
  robots: { index: false, follow: false },
};

/** 后台入口：未登录显示登录表单，已登录进入文章管理面板。 */
export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session?.user) {
    return <AdminLogin />;
  }
  return <AdminPanel />;
}
