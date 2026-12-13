import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  validatePostInput,
  normalizeTags,
  SLUG_PATTERN,
  type PostInput,
} from "@/lib/post-input";

async function requireAdmin(): Promise<boolean> {
  const session = await getAdminSession();
  return Boolean(session?.user);
}

type RouteParams = { params: { slug: string } };

/** 后台：更新一篇文章（slug 以路径为准，不支持改名）。 */
export async function PUT(request: Request, { params }: RouteParams) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "未登录，请先登录后台。" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "服务端写库未配置（SUPABASE_SERVICE_ROLE_KEY）。" }, { status: 500 });
  }

  const slug = params.slug;
  if (!SLUG_PATTERN.test(slug)) {
    return NextResponse.json({ error: "slug 不合法。" }, { status: 400 });
  }

  let body: Partial<PostInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是有效 JSON。" }, { status: 400 });
  }

  const invalid = validatePostInput({ ...body, slug });
  if (invalid) {
    return NextResponse.json({ error: invalid }, { status: 400 });
  }

  const payload = {
    kind: body.kind as PostInput["kind"],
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
    .update(payload)
    .eq("slug", slug)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

/** 后台：删除一篇文章。 */
export async function DELETE(_request: Request, { params }: RouteParams) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "未登录，请先登录后台。" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "服务端写库未配置（SUPABASE_SERVICE_ROLE_KEY）。" }, { status: 500 });
  }

  const slug = params.slug;
  if (!SLUG_PATTERN.test(slug)) {
    return NextResponse.json({ error: "slug 不合法。" }, { status: 400 });
  }

  const { error } = await supabase.from("posts").delete().eq("slug", slug);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
