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
  sanitizeUrl,
} from "../lib/portfolioEditor";

gsap.registerPlugin(ScrollTrigger);

export const Certifications = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const { data, openEditor } = usePortfolio();
  const { certifications, achievements, languages, chapters } = data;

  const chapterConfig = chapters.find((c) => c.key === "certifications");
  const chapterNum = getChapterDisplayNumber(chapters, "certifications") ?? 7;
  const kicker = formatChapterKicker(
    chapterNum,
    chapterConfig?.kickerTitle ?? "Certifications & Achievements"
  );

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".cert-reveal", {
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
      id={chapterConfig?.id ?? "certifications"}
    >
      <div className="cert-reveal mb-12 space-y-2">
        <p className="section-kicker">{kicker}</p>
        <h2 className="head-text">
          Certifications &amp;{" "}
          <span className="text-accent-gradient">Achievements</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Certifications Card */}
        <div
          className={`cert-reveal ${
            achievements.length > 0 ? "lg:col-span-6" : "lg:col-span-7"
          }`}
        >
          <SpotlightCard className="h-full p-6 sm:p-7">
            <div className="flex h-full flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="grid-headtext">Certifications</h3>
                <span className="font-display text-xs font-semibold tabular-nums text-[#F59E0B]">
                  {String(certifications.length).padStart(2, "0")}
                </span>
              </div>

              <ul className="space-y-4 border-t border-white/8 pt-4">
                {certifications.map(
                  ({ id, title, issuer, year, credentialUrl }) => {
                    const safeCredentialUrl = sanitizeUrl(credentialUrl);
                    return (
                      <li
                        key={id}
                        className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 pb-4 last:border-b-0 last:pb-0"
                      >
                        <div className="space-y-1">
                          <p className="font-display text-base font-semibold text-white">
                            {title}
                          </p>
                          {(Boolean(issuer?.trim()) || Boolean(year?.trim())) && (
                            <p className="text-xs text-white-500">
                              {[issuer, year].filter(Boolean).join(" · ")}
                            </p>
                          )}
                        </div>
                        {safeCredentialUrl && (
                          <a
                            href={safeCredentialUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#F59E0B] transition-colors hover:border-[#F59E0B]/60 hover:text-white"
                          >
                            <span>View Credential</span>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className="size-3.5"
                              aria-hidden="true"
                            >
                              <path d="M7 17 17 7M7 7h10v10" />
                            </svg>
                          </a>
                        )}
                      </li>
                    );
                  }
                )}
              </ul>
            </div>
          </SpotlightCard>
        </div>

        {/* Achievements + Languages Column */}
        <div
          className={`cert-reveal ${
            achievements.length > 0 ? "lg:col-span-6" : "lg:col-span-5"
          }`}
        >
          <SpotlightCard className="h-full p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="grid-headtext">Achievements</h3>
                  <span className="font-display text-xs font-semibold tabular-nums text-[#E50914]">
                    {String(achievements.length).padStart(2, "0")}
                  </span>
                </div>

                {achievements.length > 0 ? (
                  <ul className="space-y-3 border-t border-white/8 pt-4">
                    {achievements.map(({ id, title, detail, year }) => (
                      <li
                        key={id}
                        className="flex items-start gap-3 border-b border-white/8 pb-3 last:border-b-0 last:pb-0"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-to-r from-[#E50914] to-[#F59E0B]"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-sm font-semibold text-white">
                              {title}
                            </p>
                            {year && (
                              <span className="text-xs tabular-nums text-white-500">
                                {year}
                              </span>
                            )}
                          </div>
                          {detail && (
                            <p className="text-xs leading-relaxed text-white-600">
                              {detail}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/12 bg-white/[0.015] p-4">
                    <p className="text-sm leading-relaxed text-white-600">
                      Add awards, milestones, or recognitions anytime inside{" "}
                      <code className="text-white-700">portfolioData.ts</code>{" "}
                      or using the Live Edit Box.
                    </p>
                    <button
                      type="button"
                      onClick={openEditor}
                      className="mt-3 text-xs font-semibold text-[#F59E0B] underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      Open Live Edit Box &rarr;
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-white/8 pt-5">
                <h3 className="font-display text-base font-semibold text-white">
                  Languages
                </h3>
                <p className="text-sm leading-relaxed text-white-600">
                  {languages.join(" · ")}
                </p>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
};
