"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";

/** 后台账号密码登录表单（NextAuth 凭据登录）。 */
export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("账号或密码不正确，或后台账号密码尚未配置。");
      return;
    }
    // 登录成功后刷新页面，让服务端读取到会话。
    window.location.reload();
  }

  return (
    <section className="page-top flex min-h-[60vh] items-center justify-center pb-20 pt-28">
      <div className="container-page max-w-md">
        <div className="glass-card p-7 sm:p-9">
          <p className="eyebrow eyebrow-dot">Admin</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[color:var(--text)]">
            后台登录
          </h1>
          <p className="mt-2 text-xs leading-5 text-muted">
            仅管理员可进入，登录后可新建、编辑、删除文章与随笔。
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            <label className="block">
              <span className="gb-label">账号</span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                type="text"
                autoComplete="username"
                placeholder="管理员账号"
                className="field mt-2"
                aria-label="管理员账号"
                required
              />
            </label>

            <label className="block">
              <span className="gb-label">密码</span>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                autoComplete="current-password"
                placeholder="管理员密码"
                className="field mt-2"
                aria-label="管理员密码"
                required
              />
            </label>

            {error && (
              <p role="alert" className="gb-callout gb-callout--error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 w-full py-2.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? "正在登录…" : "登录后台"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
