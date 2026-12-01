import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createGuestbookMessage } from "@/lib/guestbook";
import { fallbackAvatar } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_LENGTH = 500;

/** 提交留言：必须 GitHub 登录，内容长度 1-500 字。 */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "请先使用 GitHub 登录。" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  const content =
    body && typeof body === "object" && typeof (body as { content?: unknown }).content === "string"
      ? (body as { content: string }).content.trim()
      : "";

  if (!content) {
    return NextResponse.json({ error: "留言内容不能为空。" }, { status: 400 });
  }
  if (content.length > MAX_LENGTH) {
    return NextResponse.json(
      { error: `留言最多 ${MAX_LENGTH} 个字符。` },
      { status: 400 },
    );
  }

  const displayName = user.name || user.login;
  try {
    const message = await createGuestbookMessage(
      {
        id: user.id || user.login,
        login: user.login,
        name: displayName,
        avatar: user.image || fallbackAvatar(displayName),
      },
      content,
    );
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("[guestbook:POST]", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Vercel KV")) {
      return NextResponse.json({ error: message }, { status: 503 });
    }
    return NextResponse.json({ error: "留言保存失败，请稍后再试。" }, { status: 500 });
  }
}
