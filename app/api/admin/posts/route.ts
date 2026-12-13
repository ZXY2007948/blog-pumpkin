import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  validatePostInput,
  normalizeTags,
  type PostInput,
} from "@/lib/post-input";

async function requireAdmin(): Promise<boolean> {
  const session = await getAdminSession();
  return Boolean(session?.user);
}

/** 后台：列出全部文章（含草稿），按发布日期倒序。 */
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "未登录，请先登录后台。" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "服务端写库未配置（SUPABASE_SERVICE_ROLE_KEY）。" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("post_date", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

/** 后台：新建一篇文章 / 随笔。 */
export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "未登录，请先登录后台。" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "服务端写库未配置（SUPABASE_SERVICE_ROLE_KEY）。" }, { status: 500 });
  }

  let body: Partial<PostInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是有效 JSON。" }, { status: 400 });
  }

  const invalid = validatePostInput(body);
  if (invalid) {
    return NextResponse.json({ error: invalid }, { status: 400 });
  }

  const payload = {
    kind: body.kind as PostInput["kind"],
    slug: (body.slug as string).trim(),
    title: (body.title as string).trim(),
    description: (body.description ?? "").trim(),
    tags: normalizeTags(body.tags),
    post_date: body.post_date as string,
    cover: body.cover ?? null,
    body: (body.body as string).trim(),
    draft: Boolean(body.draft),
  };

  const { data, error } = await supabase
    .from("posts")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    console.error("[admin] 新建文章失败：", error.message);
    // slug 重复会命中唯一约束，前端据此提示更换 slug。
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  return NextResponse.json(data, { status: 201 });
}
