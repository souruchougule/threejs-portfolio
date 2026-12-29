import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

import { MagneticButton } from "../components/MagneticButton";
import { SafeImage } from "../components/SafeImage";
import { TiltCard } from "../components/TiltCard";
import { usePortfolio } from "../context/PortfolioContext";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

export const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScenePreferences();

  const { data, activeChapters } = usePortfolio();
  const { profile } = data;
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
        stagger: 0.08,
      })
        .from(
          ".hero-word",
          {
            y: 44,
            opacity: 0,
            duration: 0.85,
            stagger: 0.055,
          },
          "-=0.55"
        )
        .from(
          ".hero-portrait",
          {
            scale: 1.05,
            opacity: 0,
            duration: 1,
            ease: "power2.out",
          },
          "-=0.75"
        );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pb-12 pt-28 lg:pt-24"
    >
      {/* Editorial cinema readability scrim over drifting 3D embers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#07070B]/70 via-[#07070B]/20 to-[#07070B]/85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#07070B]/85 via-[#07070B]/35 to-transparent"
      />

      {/* Split Editorial Cinema Hero */}
      <div className="c-space relative z-10 mx-auto my-auto grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left: Editorial Copy & CTAs */}
        <div className="flex flex-col items-start gap-6 text-left lg:col-span-7">
          <div className="hero-fade flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-linear-to-r from-[#E50914] to-[#F59E0B]"
            />
            <p className="section-kicker">
              Opening &middot; {profile.role}
            </p>
          </div>

          <h1 className="hero_tag max-w-3xl text-left text-white">
            {taglineWords.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className="mr-[0.24em] inline-block overflow-hidden pb-1 align-top last:mr-0"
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

          <p className="hero-fade max-w-xl font-body text-base leading-relaxed text-white-700 sm:text-lg">
            {profile.headline}
          </p>

          <p className="hero-fade text-xs font-medium tracking-wide text-white-500">
            {profile.fullName} &middot; {profile.location}
          </p>

          {/* Primary + Secondary Cinema CTAs */}
          <div className="hero-fade mt-2 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              href="#intro-video"
              className="min-w-44 bg-[#E50914] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(229,9,20,0.38)] hover:bg-[#f41621]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-4"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
              <span>Play Intro</span>
            </MagneticButton>

            <MagneticButton
              href="#projects"
              className="min-w-44 border border-white/20 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:border-[#F59E0B]/60 hover:bg-white/[0.1]"
            >
              <span>Explore Work</span>
            </MagneticButton>
          </div>
        </div>

        {/* Right: Blended Portrait Frame with subtle 3D depth tilt */}
        <div className="hero-portrait flex justify-center lg:col-span-5 lg:justify-end">
          <TiltCard maxTilt={7} className="relative w-full max-w-[380px] lg:max-w-[420px]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl">
              {/* Warm crimson & amber atmospheric rim glow behind subject */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 bg-[radial-gradient(circle_at_30%_25%,rgba(229,9,20,0.28),transparent_55%),radial-gradient(circle_at_80%_75%,rgba(245,158,11,0.22),transparent_55%)] blur-2xl"
              />

              <SafeImage
                src={profile.avatarUrl}
                alt={profile.avatarAlt}
                fallbackLabel={profile.fullName}
                loading="eager"
                className="relative z-10 size-full object-cover object-top [mask-image:radial-gradient(ellipse_88%_90%_at_50%_42%,black_60%,transparent_100%)]"
                fallbackClassName="relative z-10 size-full text-4xl"
              />

              {/* Seamless obsidian edge blend */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 bg-linear-to-t from-[#07070B] via-transparent to-[#07070B]/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 bg-linear-to-r from-[#07070B]/65 via-transparent to-[#07070B]/30"
              />

              {/* Minimal editorial caption plate */}
              <div className="absolute bottom-5 left-5 right-5 z-30 flex items-end justify-between border-t border-white/15 pt-3">
                <div>
                  <p className="font-display text-sm font-semibold text-white">
                    {profile.fullName}
                  </p>
                  <p className="text-xs text-white-600">{profile.availability}</p>
                </div>
                <span className="font-display text-xs font-semibold tabular-nums text-[#F59E0B]">
                  01 / {String(activeChapters.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>

      {/* Subtle scroll cue */}
      <div className="hero-fade relative z-10 mx-auto mt-10 flex flex-col items-center gap-2 text-xs text-white-500">
        <span>Scroll to enter Chapter 01</span>
        <span
          aria-hidden="true"
          className="h-8 w-px bg-linear-to-b from-[#E50914] via-[#F59E0B] to-transparent"
        />
      </div>
    </section>
  );
};
