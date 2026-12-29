import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import Globe from "react-globe.gl";
import { toast } from "sonner";

import { AnimatedCounter } from "../components/AnimatedCounter";
import { MagneticButton } from "../components/MagneticButton";
import { SceneErrorBoundary } from "../components/SceneErrorBoundary";
import { SpotlightCard } from "../components/SpotlightCard";
import { TiltCard } from "../components/TiltCard";
import { portfolioData } from "../data/portfolioData";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

const GlobeFallback = ({ location }: { location: string }) => (
  <div className="flex h-60 w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-linear-to-br from-white/[0.04] via-transparent to-[#F59E0B]/10 p-6 text-center">
    <div className="mb-3 flex size-16 items-center justify-center rounded-full border border-[#E50914]/35 bg-[#E50914]/12 text-[#F59E0B]">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="size-8"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
      </svg>
    </div>
    <p className="font-display text-base font-semibold text-white">
      {location}
    </p>
    <p className="mt-1 text-xs text-white-600">
      Available for remote &amp; hybrid roles
    </p>
  </div>
);

export const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const { canRender3D, prefersReducedMotion } = useScenePreferences();
  const { profile, kpiMetrics, contactSection } = portfolioData;

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".about-reveal", {
        y: 32,
        opacity: 0,
        duration: 0.75,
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

  const handleCopy = () => {
    void navigator.clipboard.writeText(profile.email).then(
      () => {
        setHasCopied(true);
        toast.success(contactSection.copiedLabel);
        window.setTimeout(() => {
          setHasCopied(false);
        }, 2000);
      },
      () => {
        toast.error("Unable to copy email. Please copy it manually.");
      }
    );
  };

  return (
    <section ref={sectionRef} className="c-space my-24" id="about">
      <div className="about-reveal mb-10 space-y-2">
        <p className="section-kicker">Chapter 02 &middot; Profile</p>
        <h2 className="head-text">
          About <span className="text-accent-gradient">{profile.shortName}</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* 3D Tilt Profile Portrait Card */}
        <div className="about-reveal col-span-1">
          <TiltCard maxTilt={10} className="h-full rounded-2xl">
            <SpotlightCard className="h-full p-6 sm:p-7">
              <div className="flex h-full flex-col items-center justify-between gap-5 text-center">
                <div className="relative w-full max-w-[260px] overflow-hidden rounded-2xl border border-white/12 bg-black-200">
                  <img
                    src={profile.avatarUrl}
                    alt={profile.avatarAlt}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                </div>

                <div className="space-y-1">
                  <p className="grid-headtext">{profile.fullName}</p>
                  <p className="text-sm font-medium text-white-700">
                    {profile.role} &middot; {profile.location}
                  </p>
                  <p className="text-xs text-white-500">
                    {profile.availability}
                  </p>
                </div>
              </div>
            </SpotlightCard>
          </TiltCard>
        </div>

        {/* Bio + Animated KPI Metrics */}
        <div className="about-reveal col-span-1 xl:col-span-2">
          <SpotlightCard className="h-full p-6 sm:p-8">
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="space-y-3">
                <h3 className="grid-headtext">Executive Summary</h3>
                <p className="grid-subtext max-w-[70ch] leading-relaxed">
                  {profile.bio}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-white/8 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                {kpiMetrics.map(({ id, value, label, detail }) => (
                  <div key={id} className="space-y-1.5">
                    <p className="font-display text-3xl font-bold tabular-nums text-accent-gradient sm:text-4xl">
                      <AnimatedCounter value={value} />
                    </p>
                    <p className="text-sm font-semibold text-white">{label}</p>
                    <p className="text-xs leading-relaxed text-white-600">
                      {detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Location Globe / Fallback */}
        <div className="about-reveal col-span-1 xl:col-span-2">
          <SpotlightCard className="h-full p-6 sm:p-7">
            <div className="flex h-full flex-col items-center gap-6 md:flex-row">
              <div className="flex w-full shrink-0 items-center justify-center md:w-[260px]">
                {canRender3D ? (
                  <SceneErrorBoundary
                    fallback={<GlobeFallback location={profile.location} />}
                  >
                    <Globe
                      height={250}
                      width={250}
                      backgroundColor="rgba(0, 0, 0, 0)"
                      showAtmosphere
                      atmosphereColor="#E50914"
                      globeImageUrl="/assets/earth-night.jpg"
                      bumpImageUrl="/assets/earth-topology.png"
                      labelsData={[
                        {
                          lat: profile.globeCoordinates.lat,
                          lng: profile.globeCoordinates.lng,
                          text: profile.globeCoordinates.label,
                          color: "white",
                          size: 20,
                        },
                      ]}
                    />
                  </SceneErrorBoundary>
                ) : (
                  <GlobeFallback location={profile.location} />
                )}
              </div>

              <div className="flex-1 space-y-5">
                <div className="space-y-2">
                  <h3 className="grid-headtext">
                    Based in {profile.location}
                  </h3>
                  <p className="grid-subtext">
                    Experienced collaborating with Hub Incharges, operations
                    teams, core advertising accounts, and international project
                    partners across timezones.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <MagneticButton
                    href="#contact"
                    className="bg-linear-to-r from-[#E50914] to-[#F59E0B] text-white shadow-[0_10px_30px_rgba(229,9,20,0.3)]"
                  >
                    Contact Me
                  </MagneticButton>
                  <MagneticButton
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="border border-white/15 bg-white/[0.04] text-white hover:border-[#F59E0B]/50"
                  >
                    Open Resume PDF
                  </MagneticButton>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* One-Click Email Copy Card */}
        <div className="about-reveal col-span-1">
          <SpotlightCard className="h-full p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-6">
              <div className="space-y-2">
                <h3 className="grid-headtext">Direct Contact</h3>
                <p className="text-sm text-white-600">
                  Copy my email address in one click for quick outreach or role
                  inquiries.
                </p>
              </div>

              <div className="space-y-4">
                <p className="break-all font-body text-sm font-medium text-white">
                  {profile.email}
                </p>

                <MagneticButton
                  onClick={handleCopy}
                  className="w-full border border-white/15 bg-white/[0.05] text-white hover:border-[#E50914]/60"
                >
                  <img
                    src={hasCopied ? "/assets/tick.svg" : "/assets/copy.svg"}
                    alt={hasCopied ? "Copied" : "Copy"}
                    className="size-4"
                  />
                  <span>
                    {hasCopied
                      ? contactSection.copiedLabel
                      : contactSection.copyEmailLabel}
                  </span>
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
};
