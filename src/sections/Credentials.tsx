import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

import { SpotlightCard } from "../components/SpotlightCard";
import { portfolioData } from "../data/portfolioData";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

export const Credentials = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const { education, certifications, languages } = portfolioData;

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

      gsap.from(".cred-reveal", {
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
    <section ref={sectionRef} className="c-space my-24" id="education">
      <div className="cred-reveal mb-12 space-y-2">
        <p className="section-kicker">Chapter 04 &middot; Credentials</p>
        <h2 className="head-text">
          Education &amp;{" "}
          <span className="text-accent-gradient">Certifications</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Education Timeline with Glowing Scroll-Progress Line */}
        <div ref={timelineRef} className="relative pl-8 lg:col-span-8 sm:pl-10">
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
              <div key={id} className="cred-reveal relative">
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

        {/* Certifications & Languages */}
        <div className="cred-reveal lg:col-span-4">
          <SpotlightCard className="h-full p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="space-y-4">
                <h3 className="grid-headtext">Certifications</h3>
                <ul className="space-y-3">
                  {certifications.map(({ id, title }) => (
                    <li
                      key={id}
                      className="border-b border-white/8 pb-3 text-sm font-medium text-white-700 last:border-b-0 last:pb-0"
                    >
                      {title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 border-t border-white/8 pt-5">
                <h3 className="grid-headtext">Languages</h3>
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
