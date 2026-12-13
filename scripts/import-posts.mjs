/**
 * 把本地 content/articles、content/essays 下的 Markdown 导入 Supabase posts 表。
 *
 * 运行前：
 *  1. 已在 Supabase SQL Editor 执行 supabase-posts-setup.sql 建好 posts 表；
 *  2. .env.local 填好 NEXT_PUBLIC_SUPABASE_URL 与 SUPABASE_SERVICE_ROLE_KEY。
 *
 * 运行：
 *  node scripts/import-posts.mjs
 *
 * 说明：按 slug 唯一约束 upsert，重复运行不会产生重复行；草稿（draft: true）也会入库，
 * 但前台只展示已发布内容。
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { createClient } from "@supabase/supabase-js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function loadEnvFile(filePath) {
  return fs
    .readFile(filePath, "utf8")
    .then((text) => {
      for (const line of text.split(/\r?\n/)) {
        const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
        if (match && !process.env[match[1]]) {
          process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
        }
      }
    })
    .catch(() => undefined);
}

function toTags(value) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[,，]/)
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

async function collectRows() {
  const kinds = { article: "articles", essay: "essays" };
  const rows = [];

  for (const [kind, dirName] of Object.entries(kinds)) {
    const dirPath = path.join(root, "content", dirName);
    const entries = await fs.readdir(dirPath).catch(() => []);

    for (const name of entries.filter((entry) => entry.endsWith(".md"))) {
      const source = await fs.readFile(path.join(dirPath, name), "utf8");
      const parsed = matter(source);
      const data = parsed.data;
      const slug = name.replace(/\.md$/, "");

      const postDate =
        data.date && !Number.isNaN(new Date(data.date).getTime())
          ? new Date(data.date).toISOString()
          : new Date("2026-01-01T00:00:00.000Z").toISOString();

      rows.push({
        slug,
        kind,
        title: String(data.title ?? slug).trim(),
        description: String(data.description ?? "").trim(),
        tags: toTags(data.tags),
        post_date: postDate,
        cover:
          typeof data.cover === "string" && data.cover.trim() ? data.cover.trim() : null,
        body: parsed.content.trim(),
        draft: data.draft === true,
      });
    }
  }

  return rows;
}

async function main() {
  await loadEnvFile(path.join(root, ".env.local"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("缺少 NEXT_PUBLIC_SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY，请先填 .env.local。");
    process.exit(1);
  }

  const rows = await collectRows();
  if (rows.length === 0) {
    console.log("content 目录下没有可导入的 Markdown。");
    return;
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ok = [];

  for (const row of rows) {
    let lastError = null;

    // 逐条写入，单条失败重试 3 次，避免大批量请求被网络中断。
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const { data, error } = await supabase
        .from("posts")
        .upsert(row, { onConflict: "slug" })
        .select("slug, kind, title");

      if (!error) {
        ok.push(data[0]);
        lastError = null;
        break;
      }

      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    if (lastError) {
      console.error(`导入失败：${row.slug} — ${lastError.message}`);
      process.exit(1);
    }
  }

  console.log(`成功导入 ${ok.length} 篇：`);
  ok.forEach((row) => {
    console.log(`  - [${row.kind}] ${row.slug} · ${row.title}`);
  });
}

main().catch((error) => {
  console.error("脚本执行出错：", error);
  process.exit(1);
});
