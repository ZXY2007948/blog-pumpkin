import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
};

/** 内页统一头图区域，保持标题、说明和额外信息的设计一致。 */
export default function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
}: Props) {
  return (
    <header className={cn("relative pb-8 sm:pb-10", className)}>
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-ice-400/[0.07] blur-3xl"
        aria-hidden="true"
      />
      <p className="eyebrow eyebrow-dot mb-4">{eyebrow}</p>
      <h1 className="text-balance text-4xl font-semibold tracking-tight text-[color:var(--text)] sm:text-5xl">
        {title}
      </h1>
      {description && <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{description}</p>}
      {children}
    </header>
  );
}
