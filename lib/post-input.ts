import type { ContentKind } from "@/lib/types";

/** 后台新建 / 编辑文章提交的表单数据。 */
export interface PostInput {
  kind: ContentKind;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  post_date: string;
  cover: string | null;
  body: string;
  draft: boolean;
}

export const SLUG_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9-_]*$/;

/** 校验表单，返回错误信息；通过返回 null。 */
export function validatePostInput(input: Partial<PostInput>): string | null {
  if (input.kind !== "article" && input.kind !== "essay") {
    return "类型只能是 article（文章）或 essay（随笔）。";
  }
  if (typeof input.slug !== "string" || !SLUG_PATTERN.test(input.slug)) {
    return "slug 只能用小写字母、数字、短横线，且以字母或数字开头。";
  }
  if (typeof input.title !== "string" || !input.title.trim()) {
    return "标题不能为空。";
  }
  if (input.title.trim().length > 200) {
    return "标题最长 200 字。";
  }
  if (typeof input.body !== "string" || !input.body.trim()) {
    return "正文不能为空。";
  }
  if (!Array.isArray(input.tags)) {
    return "标签必须是数组。";
  }
  if (
    typeof input.post_date !== "string" ||
    Number.isNaN(new Date(input.post_date).getTime())
  ) {
    return "发布日期不合法。";
  }
  return null;
}

/** 标签去空、去重。 */
export function normalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  const seen = new Set<string>();
  tags.forEach((tag) => {
    const value = String(tag).trim();
    if (value) seen.add(value);
  });
  return Array.from(seen);
}
