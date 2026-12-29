import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

import { SpotlightCard } from "../components/SpotlightCard";
import { usePortfolio } from "../context/PortfolioContext";
import { useScenePreferences } from "../hooks/useScenePreferences";
import {
  formatChapterKicker,
  getChapterDisplayNumber,
} from "../lib/portfolioEditor";

gsap.registerPlugin(ScrollTrigger);

export const Education = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const { data } = usePortfolio();
  const { education, chapters } = data;

  const chapterConfig = chapters.find((c) => c.key === "education");
  const chapterNum = getChapterDisplayNumber(chapters, "education") ?? 6;
  const kicker = formatChapterKicker(
    chapterNum,
    chapterConfig?.kickerTitle ?? "Academic Background"
  );

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current || !timelineRef.current) {
        return;
      }

      gsap.fromTo(
        ".edu-progress-line",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 80%",
            end: "bottom 75%",
            scrub: true,
          },
        }
      );

      gsap.from(".edu-reveal", {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      className="c-space my-24"
      id={chapterConfig?.id ?? "education"}
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Chapter Summary Column */}
        <div className="edu-reveal lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-28">
            <p className="section-kicker">{kicker}</p>
            <h2 className="head-text">
              Formal <span className="text-accent-gradient">Education</span>
            </h2>
            <p className="text-sm leading-relaxed text-white-600 sm:text-base">
              Quantitative foundation in mathematics and sciences, combined with
              postgraduate specialization in business analytics and marketing.
            </p>

            <div className="border-t border-white/10 pt-5">
              <p className="font-display text-3xl font-bold tabular-nums text-white">
                {String(education.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs tracking-wide text-white-500">
                Academic degrees completed
              </p>
            </div>
          </div>
        </div>

        {/* Education Timeline with Glowing Crimson-to-Gold Scroll-Progress Line */}
        <div ref={timelineRef} className="relative pl-8 sm:pl-10 lg:col-span-8">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-3 top-2 w-px bg-white/10"
          />
          <div
            aria-hidden="true"
            className="edu-progress-line absolute bottom-2 left-3 top-2 w-0.5 rounded-full bg-linear-to-b from-[#E50914] via-[#F97316] to-[#F59E0B] shadow-[0_0_16px_rgba(245,158,11,0.7)]"
            style={{ transformOrigin: "top center" }}
          />

          <div className="space-y-5">
            {education.map(({ id, institution, degree, duration }) => (
              <div key={id} className="edu-reveal relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-7 size-3 rounded-full border-2 border-[#F59E0B] bg-[#07070B] shadow-[0_0_12px_rgba(245,158,11,0.85)] sm:-left-[33px]"
                />

                <SpotlightCard className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white">
                      {institution}
                    </h3>
                    <span className="text-xs font-medium tabular-nums text-white-500">
                      {duration}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-white-600">{degree}</p>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
