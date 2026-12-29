import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

import type { ProjectItem } from "../data/portfolioData";
import { SafeImage } from "./SafeImage";

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const CaseStudyModal = ({ project, onClose }: CaseStudyModalProps) => {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="case-study-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          data-lenis-prevent
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0b0b11] shadow-[0_30px_90px_rgba(0,0,0,0.9)]"
          >
            <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-black">
              <video
                src={project.texture}
                muted
                loop
                autoPlay
                playsInline
                className="size-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0b0b11] via-transparent to-black/35"
              />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:border-[#E50914] hover:bg-black/85"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-lg p-2.5" style={project.logoStyle}>
                  <SafeImage
                    src={project.logo}
                    alt={`${project.title} logo`}
                    fallbackLabel={project.title}
                    className="size-8 object-contain"
                    fallbackClassName="size-8 rounded-md text-xs"
                  />
                </div>
                <div>
                  <h3
                    id="case-study-title"
                    className="font-display text-2xl font-bold text-white sm:text-3xl"
                  >
                    {project.title}
                  </h3>
                  <p className="mt-1 text-xs text-white-500">
                    {project.tags.map((t) => t.name).join(" · ")}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-white-600 sm:text-base">
                <p>{project.desc}</p>
                <p>{project.subdesc}</p>
              </div>

              <div className="space-y-3 border-t border-white/8 pt-5">
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F59E0B] uppercase">
                  Key Outcomes &amp; Approach
                </h4>
                <ul className="space-y-2.5 text-sm leading-relaxed text-white-700">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-to-r from-[#E50914] to-[#F59E0B]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/8 pt-5">
                {project.href && (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn bg-[#E50914] text-white hover:bg-[#c80711]"
                  >
                    Open Live View
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="btn border border-white/15 bg-white/5 text-white hover:bg-white/10"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
