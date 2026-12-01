import { LEARNING_BOARD } from "@/lib/site";

/**
 * 首页学习进度看板。
 * 进度是自评值，直接在 lib/site.ts 的 LEARNING_BOARD 中修改。
 */
export default function LearningBoard() {
  const average = Math.round(
    LEARNING_BOARD.reduce((sum, item) => sum + item.progress, 0) / LEARNING_BOARD.length,
  );

  return (
    <section className="glass-card panel-atmosphere relative h-full p-6 sm:p-7" aria-labelledby="learning-board-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow eyebrow-dot">Learning board</p>
          <h3
            id="learning-board-title"
            className="mt-2 text-base font-semibold tracking-tight text-[color:var(--text)]"
          >
            这段时间在学什么
          </h3>
        </div>
        <div className="text-right">
          <p className="font-mono text-2xl font-semibold tracking-tight text-accent">
            {average}
            <span className="ml-0.5 text-xs text-muted">%</span>
          </p>
          <p className="text-[9px] uppercase tracking-[0.16em] text-muted">Average</p>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {LEARNING_BOARD.map((item) => (
          <div key={item.title}>
            <div className="mb-2 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-soft">{item.title}</p>
                <p className="mt-0.5 truncate text-[10px] text-muted">{item.note}</p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-muted">{item.progress}%</span>
            </div>
            <div className="stat-bar-track">
              <div
                className="stat-bar-fill transition-[width] duration-700"
                style={{ width: `${item.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 border-t border-[color:var(--border)] pt-3 text-[10px] leading-5 text-muted">
        进度为个人自评，用于提醒自己保持节奏，不代表能力评级。
      </p>
    </section>
  );
}
