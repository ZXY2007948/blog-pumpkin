import type { NextAuthOptions, Session } from "next-auth";
import { getServerSession } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

/**
 * 本地演示模式：当前电脑暂时无法访问 GitHub OAuth，
 * 本地开发时临时放行文章、随笔查看；留言、评论仍需配置 GitHub OAuth 与 KV。
 * 正式上线前请把下面这行改回 false，并在 .env.local 填好 GitHub 凭据。
 */
const LOCAL_DEMO_MODE = true;

const DEMO_SESSION: Session = {
  user: {
    id: "local-demo-user",
    login: "local-demo",
    name: "本地演示用户",
    image: "",
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

/**
 * NextAuth 配置：只启用 GitHub OAuth，不提供自定义注册入口。
 * 必须配置的环境变量：
 * - NEXTAUTH_SECRET
 * - NEXTAUTH_URL
 * - GITHUB_CLIENT_ID
 * - GITHUB_CLIENT_SECRET
 */
export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          // 只申请公开资料，不读取私有仓库。
          scope: "read:user user:email",
        },
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 天
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, profile }) {
      if (profile) {
        const github = profile as {
          id?: number | string;
          login?: string;
          name?: string;
          avatar_url?: string;
        };
        token.githubId = github.id ? String(github.id) : token.sub;
        token.login = github.login;
        token.name = github.name || github.login || token.name;
        token.picture = github.avatar_url || token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.githubId ?? token.sub ?? "");
        session.user.login = String(token.login ?? session.user.name ?? "github-user");
        session.user.name = session.user.name || session.user.login;
      }
      return session;
    },
  },
};

export function getCurrentSession() {
  if (LOCAL_DEMO_MODE) return Promise.resolve(DEMO_SESSION);
  return getServerSession(authOptions);
}

/** 用于 API Route 的统一登录校验：未登录返回 null，由调用方返回 401。 */
export async function getSessionUser() {
  const session = await getCurrentSession();
  return session?.user ?? null;
}
