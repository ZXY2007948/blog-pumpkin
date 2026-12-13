import NextAuth, {
  type NextAuthOptions,
  getServerSession,
  type Session,
  type User,
} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

/**
 * 后台管理员登录（账号密码凭据）。
 *
 * 账号密码来自环境变量 ADMIN_USERNAME / ADMIN_PASSWORD，不写进代码、不进公开仓库。
 * 会话策略使用 JWT，只在服务端和 HttpOnly Cookie 中持有，前端不碰密钥。
 */

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    CredentialsProvider({
      name: "管理员",
      credentials: {
        username: { label: "账号", type: "text", placeholder: "管理员账号" },
        password: { label: "密码", type: "password" },
      },
      authorize(credentials) {
        const adminUsername = process.env.ADMIN_USERNAME;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminUsername || !adminPassword) {
          throw new Error("后台账号密码尚未配置（ADMIN_USERNAME / ADMIN_PASSWORD）。");
        }
        if (
          credentials?.username === adminUsername &&
          credentials.password === adminPassword
        ) {
          return { id: "admin", name: "南瓜派", role: "admin" } as User;
        }
        return null;
      },
    }),
  ],
  pages: { signIn: "/admin" },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as User & { role?: string }).role ?? "admin";
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role =
          (token as { role?: string }).role ?? "admin";
      }
      return session;
    },
  },
};

const nextAuth = NextAuth(authOptions);

/** NextAuth 4.x 路由处理器，本身同时挂 GET / POST。 */
export const handler = nextAuth.handler;

/** 服务端读取当前登录会话；未登录返回 null。 */
export async function getAdminSession(): Promise<Session | null> {
  return getServerSession(authOptions);
}
