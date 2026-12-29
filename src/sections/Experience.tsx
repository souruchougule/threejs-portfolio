import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

import { CompanyLogo } from "../components/CompanyLogo";
import { SpotlightCard } from "../components/SpotlightCard";
import { usePortfolio } from "../context/PortfolioContext";
import { useScenePreferences } from "../hooks/useScenePreferences";
import {
  formatChapterKicker,
  formatDisplayDomain,
  getChapterDisplayNumber,
  sanitizeUrl,
} from "../lib/portfolioEditor";

gsap.registerPlugin(ScrollTrigger);

export const Experience = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { data } = usePortfolio();
  const { experience, profile, chapters } = data;
  const { prefersReducedMotion } = useScenePreferences();

  const chapterConfig = chapters.find((c) => c.key === "experience");
  const chapterNum = getChapterDisplayNumber(chapters, "experience") ?? 4;
  const kicker = formatChapterKicker(
    chapterNum,
    chapterConfig?.kickerTitle ?? "Career Path"
  );

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current || !timelineRef.current) {
        return;
      }

      gsap.fromTo(
        ".exp-progress-line",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 75%",
            end: "bottom 75%",
            scrub: true,
          },
        }
      );

      gsap.from(".exp-item", {
        x: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: timelineRef.current,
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
      id={chapterConfig?.id ?? "work"}
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Chapter Summary Column */}
        <div className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-28">
            <p className="section-kicker">{kicker}</p>
            <h2 className="head-text">
              Work <span className="text-accent-gradient">Experience</span>
            </h2>
            <p className="text-sm leading-relaxed text-white-600 sm:text-base">
              Hands-on operational MIS reporting, retail campaign analytics, and
              B2B market research across logistics, media, and growth teams.
            </p>

            <div className="border-t border-white/10 pt-5">
              <p className="font-display text-3xl font-bold tabular-nums text-white">
                {String(experience.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs tracking-wide text-white-500">
                Roles spanning {profile.location}
              </p>
            </div>
          </div>
        </div>

        {/* Glowing Crimson-to-Gold Scroll-Progress Timeline */}
        <div ref={timelineRef} className="relative pl-8 sm:pl-10 lg:col-span-8">
          {/* Base rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-3 top-2 w-px bg-white/10"
          />
          {/* Glowing ScrollTrigger progress line */}
          <div
            aria-hidden="true"
            className="exp-progress-line absolute bottom-2 left-3 top-2 w-0.5 rounded-full bg-linear-to-b from-[#E50914] via-[#F97316] to-[#F59E0B] shadow-[0_0_18px_rgba(229,9,20,0.75)]"
            style={{ transformOrigin: "top center" }}
          />

          <div className="space-y-6">
            {experience.map(
              ({
                company,
                companyUrl,
                duration,
                highlights,
                id,
                location,
                logoUrl,
                role,
                summary,
              }) => {
                const safeCompanyUrl = sanitizeUrl(companyUrl);
                const domainLabel = formatDisplayDomain(safeCompanyUrl);

                return (
                  <div key={id} className="exp-item relative">
                    {/* Timeline node */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] top-7 size-3 rounded-full border-2 border-[#E50914] bg-[#07070B] shadow-[0_0_14px_rgba(229,9,20,0.85)] sm:-left-[33px]"
                    />

                    <SpotlightCard className="p-6 sm:p-7">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex min-w-0 items-start gap-3.5">
                            <CompanyLogo company={company} logoUrl={logoUrl} />
                            <div className="min-w-0">
                              <h3 className="font-display text-xl font-bold text-white">
                                {safeCompanyUrl ? (
                                  <a
                                    href={safeCompanyUrl}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-[#F59E0B]"
                                  >
                                    <span>{company}</span>
                                    <svg
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      className="size-4 shrink-0 text-white-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F59E0B]"
                                      aria-hidden="true"
                                    >
                                      <path d="M7 17 17 7M7 7h10v10" />
                                    </svg>
                                  </a>
                                ) : (
                                  company
                                )}
                              </h3>
                              <p className="mt-0.5 text-sm font-medium text-[#F59E0B]">
                                {role}
                              </p>
                              {safeCompanyUrl && (
                                <a
                                  href={safeCompanyUrl}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-white-500 transition-colors hover:text-white"
                                >
                                  <span>{domainLabel || "Company Website"}</span>
                                  <span aria-hidden="true">↗</span>
                                </a>
                              )}
                            </div>
                          </div>

                          <p className="shrink-0 text-xs font-medium tabular-nums text-white-500">
                            {location} &middot; {duration}
                          </p>
                        </div>

                        <p className="text-sm leading-relaxed text-white-700">
                          {summary}
                        </p>

                        <ul className="space-y-2 border-t border-white/8 pt-4 text-sm text-white-600">
                          {highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 size-1 shrink-0 rounded-full bg-[#E50914]"
                              />
                              <span className="leading-relaxed">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </SpotlightCard>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
