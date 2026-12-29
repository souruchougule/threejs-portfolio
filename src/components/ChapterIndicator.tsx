import { CHAPTER_PRESETS, type ChapterPreset } from "../data/chapters";

interface ChapterIndicatorProps {
  activeIndex: number;
  chapters?: readonly ChapterPreset[];
  onJump: (id: string, index: number) => void;
}

export const ChapterIndicator = ({
  activeIndex,
  chapters = CHAPTER_PRESETS,
  onJump,
}: ChapterIndicatorProps) => {
  const safeIndex = Math.max(0, Math.min(chapters.length - 1, activeIndex));
  const formattedCurrent = String(safeIndex + 1).padStart(2, "0");
  const formattedTotal = String(chapters.length).padStart(2, "0");
  const activeChapter = chapters[safeIndex];

  return (
    <aside
      aria-label="Chapter navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:right-6 lg:flex"
    >
      <div className="rounded-lg border border-white/10 bg-[#07070B]/80 px-3 py-1.5 text-right backdrop-blur-md">
        <p className="font-display text-xs font-semibold tabular-nums tracking-wider text-white">
          <span className="text-[#E50914]">{formattedCurrent}</span>
          <span className="mx-1 text-white-500">/</span>
          <span className="text-white-600">{formattedTotal}</span>
        </p>
        <p className="mt-0.5 text-[11px] text-white-500">
          {activeChapter?.label ?? ""}
        </p>
      </div>

      <nav className="flex flex-col items-end gap-2.5 pr-1">
        {chapters.map((chapter) => {
          const isActive = chapter.index === safeIndex;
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
                    ? "h-6 w-1.5 bg-linear-to-b from-[#E50914] to-[#F59E0B] shadow-[0_0_12px_rgba(229,9,20,0.85)]"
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
