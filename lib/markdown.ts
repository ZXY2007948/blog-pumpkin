import GithubSlugger from "github-slugger";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import type { Heading } from "@/lib/types";

type MarkdownNode = {
  type: string;
  depth?: number;
  value?: string;
  children?: MarkdownNode[];
};

function nodeToText(node: MarkdownNode): string {
  if (typeof node.value === "string") return node.value;
  if (!node.children) return "";
  return node.children.map(nodeToText).join("");
}

/**
 * 在服务端从 Markdown AST 提取 h2 / h3，生成与 rehype-slug 一致的锚点。
 * 这样侧边目录跳转与正文标题 id 能严格对应。
 */
function extractHeadings(source: string): Heading[] {
  const tree = unified().use(remarkParse).parse(source) as unknown as MarkdownNode;
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];

  visit(tree as never, (node: MarkdownNode) => {
    if (node.type !== "heading" || typeof node.depth !== "number") return;
    const text = nodeToText(node).trim();
    if (!text) return;
    const id = slugger.slug(text);
    if (node.depth === 2 || node.depth === 3) {
      headings.push({ id, text, depth: node.depth });
    }
  });

  return headings;
}

/** Markdown -> 可安全渲染的 HTML（内容来自本地受信任文件）。 */
export async function renderMarkdown(source: string): Promise<{
  html: string;
  headings: Heading[];
}> {
  const headings = extractHeadings(source);

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: "append",
      properties: {
        className: ["heading-anchor"],
        ariaLabel: "复制此章节锚点",
      },
      content: { type: "text", value: "#" },
    })
    .use(rehypeHighlight, {
      detect: false,
      ignoreMissing: true,
      subset: [
        "sql",
        "java",
        "html",
        "xml",
        "shell",
        "bash",
        "sh",
        "javascript",
        "typescript",
        "json",
        "css",
        "yaml",
        "powershell",
        "python",
      ],
    })
    .use(rehypeStringify)
    .process(source);

  return { html: String(file), headings };
}
