import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * NextAuth 路由。
 * GitHub OAuth 回调地址：/api/auth/callback/github
 */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
