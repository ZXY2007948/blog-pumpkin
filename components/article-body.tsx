"use client";

import { useEffect, useRef } from "react";

type Props = {
  html: string;
};

const LANGUAGE_LABELS: Record<string, string> = {
  bash: "SHELL",
  sh: "SHELL",
  shell: "SHELL",
  zsh: "SHELL",
  xml: "HTML",
  html: "HTML",
  js: "JAVASCRIPT",
  ts: "TYPESCRIPT",
  powershell: "POWERSHELL",
  py: "PYTHON",
};

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // 非 HTTPS 本地环境的降级方案。
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.select();
  const successful = document.execCommand("copy");
  textarea.remove();
  if (!successful) throw new Error("COPY_FAILED");
}

/**
 * 文章正文渲染器。
 * 服务端输出 Markdown HTML，客户端只为代码块添加语言标签与一键复制按钮，
 * 同时补上图片懒加载和外部链接安全属性。
 */
export default function ArticleBody({ html }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const timers: number[] = [];

    root.querySelectorAll<HTMLImageElement>("img").forEach((image) => {
      image.loading = "lazy";
      image.decoding = "async";
    });

    root.querySelectorAll<HTMLAnchorElement>("a").forEach((anchor) => {
      const href = anchor.getAttribute("href") || "";
      if (/^https?:\/\//i.test(href)) {
        anchor.target = "_blank";
        anchor.rel = "noreferrer noopener";
      }
    });

    root.querySelectorAll<HTMLPreElement>("pre").forEach((pre) => {
      const code = pre.querySelector("code");
      if (!code) return;

      const languageClass = Array.from(code.classList).find((name) =>
        name.startsWith("language-"),
      );
      const rawLanguage = languageClass?.replace("language-", "").toLowerCase() ?? "";
      const label = LANGUAGE_LABELS[rawLanguage] || rawLanguage.toUpperCase() || "CODE";
      pre.dataset.language = label;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy";
      button.textContent = "复制";
      button.setAttribute("aria-label", "复制这段代码");

      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const text = code.textContent || "";
        try {
          await copyText(text);
          button.textContent = "已复制";
          button.dataset.copied = "true";
          const timer = window.setTimeout(() => {
            button.textContent = "复制";
            delete button.dataset.copied;
          }, 1800);
          timers.push(timer);
        } catch {
          button.textContent = "复制失败";
          const timer = window.setTimeout(() => {
            button.textContent = "复制";
          }, 1800);
          timers.push(timer);
        }
      });

      pre.appendChild(button);
    });

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      root.querySelectorAll(".code-copy").forEach((button) => button.remove());
    };
  }, [html]);

  return (
    <div
      ref={rootRef}
      className="article-prose"
      // 内容来自本地受信任的 Markdown 文件，不渲染用户输入。
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
