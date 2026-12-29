import { CHAPTER_PRESETS, TOTAL_CHAPTERS } from "../data/chapters";

interface ChapterIndicatorProps {
  activeIndex: number;
  onJump: (id: string, index: number) => void;
}

export const ChapterIndicator = ({
  activeIndex,
  onJump,
}: ChapterIndicatorProps) => {
  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(TOTAL_CHAPTERS).padStart(2, "0");
  const activeLabel = CHAPTER_PRESETS[activeIndex]?.label ?? "";

  return (
    <aside
      aria-label="Chapter navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:right-6 lg:flex"
    >
      {/* Compact numeric counter */}
      <div className="rounded-lg border border-white/10 bg-[#050508]/75 px-3 py-1.5 text-right backdrop-blur-md">
        <p className="font-display text-xs font-semibold tabular-nums tracking-wider text-white">
          <span className="text-[#06B6D4]">{formattedCurrent}</span>
          <span className="mx-1 text-white-500">/</span>
          <span className="text-white-600">{formattedTotal}</span>
        </p>
        <p className="mt-0.5 text-[11px] text-white-500">{activeLabel}</p>
      </div>

      {/* Vertical chapter jump nodes */}
      <nav className="flex flex-col items-end gap-2.5 pr-1">
        {CHAPTER_PRESETS.map((chapter) => {
          const isActive = chapter.index === activeIndex;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onJump(chapter.id, chapter.index)}
              aria-label={`Jump to chapter ${chapter.index + 1}: ${chapter.label}`}
              aria-current={isActive ? "true" : undefined}
              className="group flex items-center gap-2.5 py-0.5"
            >
              <span
                className={`text-[11px] font-medium transition-all duration-200 ${
                  isActive
                    ? "translate-x-0 text-white opacity-100"
                    : "translate-x-1 text-white-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                }`}
              >
                {chapter.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-6 w-1.5 bg-linear-to-b from-[#06B6D4] to-[#8B5CF6] shadow-[0_0_10px_rgba(6,182,212,0.8)]"
                    : "h-2 w-1.5 bg-white/25 group-hover:bg-white/60"
                }`}
              />
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
