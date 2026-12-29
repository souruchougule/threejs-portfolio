import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { MagneticButton } from "../components/MagneticButton";
import { SocialIcon } from "../components/SocialIcon";
import { SpotlightCard } from "../components/SpotlightCard";
import { usePortfolio } from "../context/PortfolioContext";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

export const Contact = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const { data } = usePortfolio();
  const { profile, socialLinks, contactSection } = data;
  const [hasCopied, setHasCopied] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".contact-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const handleCopyEmail = () => {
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
    <section ref={sectionRef} className="c-space my-24" id="contact">
      <div className="contact-reveal relative overflow-hidden rounded-3xl glass-card px-6 py-16 sm:px-12 sm:py-20">
        {/* Ambient crimson & warm amber glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[#E50914]/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-[#F59E0B]/14 blur-[110px]"
        />

        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <p className="section-kicker mb-3">Finale &middot; Get In Touch</p>
          <h2 className="head-text">
            {contactSection.heading.split(" ")[0]}{" "}
            <span className="text-accent-gradient">
              {contactSection.heading.split(" ").slice(1).join(" ")}
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white-600">
            {contactSection.subtitle}
          </p>

          <p className="mt-5 text-sm font-medium text-white-500">
            {profile.location} &middot; {profile.phone}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton
              href={`mailto:${profile.email}?subject=${encodeURIComponent(
                `Portfolio Inquiry — ${profile.fullName}`
              )}`}
              className="min-w-44 bg-[#E50914] text-white shadow-[0_12px_36px_rgba(229,9,20,0.34)] hover:bg-[#f41621]"
            >
              <SocialIcon platform="email" className="size-4" />
              <span>{contactSection.primaryCta}</span>
            </MagneticButton>

            <MagneticButton
              onClick={handleCopyEmail}
              className="min-w-44 border border-white/15 bg-white/[0.04] text-white hover:border-[#F59E0B]/55"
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

            <MagneticButton
              href={`tel:+91${profile.phone}`}
              className="min-w-36 border border-white/15 bg-white/[0.04] text-white hover:border-[#E50914]/55"
            >
              <SocialIcon platform="phone" className="size-4" />
              <span>{contactSection.callLabel}</span>
            </MagneticButton>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {socialLinks.map(({ id, name, platform, url, label }) => {
              const isExternal = url.startsWith("http");
              return (
                <SpotlightCard key={id} className="p-4">
                  <a
                    href={url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noreferrer noopener" : undefined}
                    className="flex flex-col items-center gap-2 text-center"
                  >
                    <span className="flex size-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white">
                      <SocialIcon platform={platform} className="size-5" />
                    </span>
                    <span className="font-display text-sm font-semibold text-white">
                      {name}
                    </span>
                    <span className="w-full truncate text-xs text-white-600">
                      {label}
                    </span>
                  </a>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
