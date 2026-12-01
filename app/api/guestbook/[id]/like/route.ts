import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { toggleGuestbookLike } from "@/lib/guestbook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * 点赞 / 取消点赞。
 * 使用 Set 记录每个用户点过赞的留言，同一用户对同一条留言只能点一次。
 */
export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "请先使用 GitHub 登录。" }, { status: 401 });
  }

  const messageId = params.id;
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(messageId)) {
    return NextResponse.json({ error: "留言 ID 不合法。" }, { status: 400 });
  }

  try {
    const result = await toggleGuestbookLike(messageId, user.id || user.login);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "MESSAGE_NOT_FOUND") {
      return NextResponse.json({ error: "这条留言不存在或已被删除。" }, { status: 404 });
    }
    if (message.includes("Vercel KV")) {
      return NextResponse.json({ error: message }, { status: 503 });
    }
    console.error("[guestbook:like]", error);
    return NextResponse.json({ error: "点赞失败，请稍后再试。" }, { status: 500 });
  }
}
