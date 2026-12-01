import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createArticleComment } from "@/lib/comments";
import { fallbackAvatar } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_LENGTH = 500;

/** 文章评论：必须登录；评论仅对该文章可见。 */
export async function POST(
  request: Request,
  { params }: { params: { slug: string } },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "请先使用 GitHub 登录。" }, { status: 401 });
  }

  if (!/^[a-zA-Z0-9][a-zA-Z0-9-_]*$/.test(params.slug)) {
    return NextResponse.json({ error: "文章地址不合法。" }, { status: 400 });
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
    return NextResponse.json({ error: "评论内容不能为空。" }, { status: 400 });
  }
  if (content.length > MAX_LENGTH) {
    return NextResponse.json(
      { error: `评论最多 ${MAX_LENGTH} 个字符。` },
      { status: 400 },
    );
  }

  const displayName = user.name || user.login;

  try {
    const comment = await createArticleComment(
      params.slug,
      {
        id: user.id || user.login,
        login: user.login,
        name: displayName,
        avatar: user.image || fallbackAvatar(displayName),
      },
      content,
    );
    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("[comments:POST]", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Vercel KV")) {
      return NextResponse.json({ error: message }, { status: 503 });
    }
    return NextResponse.json({ error: "评论发布失败，请稍后再试。" }, { status: 500 });
  }
}
