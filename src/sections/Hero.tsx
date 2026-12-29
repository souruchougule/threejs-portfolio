import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

import { MagneticButton } from "../components/MagneticButton";
import { TiltCard } from "../components/TiltCard";
import { portfolioData } from "../data/portfolioData";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

export const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScenePreferences();

  const { profile } = portfolioData;
  const taglineWords = profile.tagline.split(" ");
  const accentStartIndex = Math.max(0, taglineWords.length - 2);

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-fade", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
      }).from(
        ".hero-word",
        {
          y: 42,
          opacity: 0,
          duration: 0.8,
          stagger: 0.06,
        },
        "-=0.5"
      );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pb-12 pt-28"
    >
      {/* Subtle readability gradient over the persistent 3D chapter stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#050508]/65 via-[#050508]/15 to-[#050508]/75"
      />

      {/* Foreground Split-Headline Content */}
      <div className="c-space relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center gap-5 text-center">
        {/* Profile Portrait with 3D Perspective Tilt */}
        <div className="hero-fade w-fit">
          <TiltCard maxTilt={14} className="rounded-full">
            <div className="rounded-full border border-white/20 bg-white/[0.05] p-1.5 shadow-[0_20px_60px_rgba(6,182,212,0.2)] backdrop-blur-md">
              <img
                src={profile.avatarUrl}
                alt={profile.avatarAlt}
                referrerPolicy="no-referrer"
                className="size-24 rounded-full border border-white/15 object-cover object-top sm:size-28"
              />
            </div>
          </TiltCard>
        </div>

        <p className="hero-fade font-body text-sm font-medium tracking-wide text-white-700 sm:text-base">
          {profile.fullName} &middot; {profile.location}
        </p>

        <h1 className="hero_tag max-w-4xl text-white">
          {taglineWords.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className="mr-[0.26em] inline-block overflow-hidden pb-1 align-top last:mr-0"
            >
              <span
                className={`hero-word inline-block ${
                  index >= accentStartIndex ? "text-accent-gradient" : ""
                }`}
              >
                {word}
              </span>
            </span>
          ))}
        </h1>

        <p className="hero-fade max-w-2xl text-sm font-medium text-white-600 sm:text-base">
          {profile.headline}
        </p>

        {/* Magnetic CTA Row */}
        <div className="hero-fade mt-3 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton
            href="#story"
            className="min-w-48 bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] text-white shadow-[0_12px_36px_rgba(6,182,212,0.28)] hover:opacity-95"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
            <span>Watch My Story</span>
          </MagneticButton>

          <MagneticButton
            href="#projects"
            className="min-w-44 border border-white/15 bg-white/[0.05] text-white backdrop-blur-md hover:border-[#06B6D4]/50 hover:bg-white/[0.09]"
          >
            Explore Projects
          </MagneticButton>

          <MagneticButton
            href="#contact"
            className="min-w-40 border border-white/15 bg-white/[0.05] text-white backdrop-blur-md hover:border-[#8B5CF6]/50 hover:bg-white/[0.09]"
          >
            Contact Me
          </MagneticButton>
        </div>
      </div>

      {/* Subtle scroll cue */}
      <div className="hero-fade relative z-10 mx-auto mt-8 flex flex-col items-center gap-2 text-xs text-white-500">
        <span>Scroll to enter next scene</span>
        <span
          aria-hidden="true"
          className="h-8 w-px bg-linear-to-b from-[#06B6D4] to-transparent"
        />
      </div>
    </section>
  );
};
