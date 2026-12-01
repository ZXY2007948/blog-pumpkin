import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
  /** 供 <section aria-labelledby> 引用的标题 id。 */
  titleId?: string;
};

/** 统一的分区标题，避免每个页面各写一套行高与间距。 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  className,
  titleId,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "items-center text-center sm:flex-col sm:items-center",
        className,
      )}
    >
      <div className={cn(align === "center" && "mx-auto max-w-2xl")}>
        {eyebrow && (
          <p className="eyebrow eyebrow-dot mb-3">
            <span>{eyebrow}</span>
          </p>
        )}
        <h2 id={titleId} className="section-title">
          {title}
        </h2>
        {description && <p className="section-lead">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
