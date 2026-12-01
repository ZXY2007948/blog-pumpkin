import Link from "next/link";
import { ArrowLeftIcon, CrystalIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <section className="page-top flex min-h-[78vh] items-center pb-20">
      <div className="container-page">
        <div className="glass-card mx-auto max-w-lg px-7 py-12 text-center sm:px-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-ice-300/20 bg-ice-400/[0.06] text-ice-300 shadow-glow">
            <CrystalIcon className="h-7 w-7" />
          </span>
          <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
            Error / 404
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--text)]">
            这片雪地上没有内容
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            链接可能已经失效，或对应的 Markdown 文件尚未创建。
          </p>
          <Link href="/" className="btn-primary mt-8">
            <ArrowLeftIcon className="h-4 w-4" />
            返回首页
          </Link>
        </div>
      </div>
    </section>
  );
}
