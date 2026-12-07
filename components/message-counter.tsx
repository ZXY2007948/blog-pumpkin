"use client";

import { useEffect, useState } from "react";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/**
 * 留言数：静态页无法在服务端读库，这里在浏览器里问一次 Supabase。
 * 只取 count，不拉正文；失败就显示 —，不假装是 0。
 */
export default function MessageCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    let alive = true;

    fetch(`${SUPABASE_URL}/rest/v1/guestbook_messages?select=id`, {
      method: "HEAD",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: "count=exact",
      },
    })
      .then((response) => {
        if (!response.ok) return null;
        const total = Number((response.headers.get("content-range") || "").split("/").pop());
        return Number.isFinite(total) ? total : null;
      })
      .then((value) => {
        if (alive) setCount(value);
      })
      .catch(() => {
        if (alive) setCount(null);
      });

    return () => {
      alive = false;
    };
  }, []);

  return <>{count === null ? "—" : count}</>;
}
