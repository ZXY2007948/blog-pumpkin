"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/types";

type Props = {
  headings: Heading[];
};

/** 文章详情侧边悬浮目录，自动抓取 h2 / h3 并高亮当前章节。 */
export default function TableOfContents({ headings }: Props) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let current = headings[0]?.id ?? "";
        for (const heading of headings) {
          const element = document.getElementById(heading.id);
          if (!element) continue;
          if (element.getBoundingClientRect().top <= 132) {
            current = heading.id;
          } else {
            break;
          }
        }
        setActiveId(current);
      });
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="文章目录">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
          On this page
        </p>
        <span className="font-mono text-[9px] text-muted">{headings.length}</span>
      </div>
      <div className="max-h-[62vh] overflow-y-auto pr-1">
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            className="toc-link"
            data-active={activeId === heading.id}
            data-depth={heading.depth}
            aria-current={activeId === heading.id ? "location" : undefined}
          >
            {heading.text}
          </a>
        ))}
      </div>
    </nav>
  );
}
