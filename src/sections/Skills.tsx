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

export const Skills = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const { data } = usePortfolio();
  const { skillCategories, chapters } = data;

  const chapterConfig = chapters.find((c) => c.key === "skills");
  const chapterNum = getChapterDisplayNumber(chapters, "skills") ?? 3;
  const kicker = formatChapterKicker(
    chapterNum,
    chapterConfig?.kickerTitle ?? "Capabilities"
  );

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".skill-card", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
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
      id={chapterConfig?.id ?? "skills"}
    >
      <div className="mb-12 space-y-2">
        <p className="section-kicker">{kicker}</p>
        <h2 className="head-text">
          Skills &amp; <span className="text-accent-gradient">Expertise</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {skillCategories.map(({ id, category, description, items }, index) => (
          <div key={id} className="skill-card h-full">
            <SpotlightCard className="h-full p-6 sm:p-7">
              <div className="flex h-full flex-col gap-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium tabular-nums text-white-500">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="grid-headtext">{category}</h3>
                  <p className="text-sm leading-relaxed text-white-600">
                    {description}
                  </p>
                </div>

                <ul className="space-y-2.5 border-t border-white/8 pt-4">
                  {items.map((skill) => (
                    <li
                      key={skill}
                      className="flex items-start gap-2.5 text-sm text-white-700"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-to-r from-[#E50914] to-[#F59E0B]"
                      />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </SpotlightCard>
          </div>
        ))}
      </div>
    </section>
  );
};
