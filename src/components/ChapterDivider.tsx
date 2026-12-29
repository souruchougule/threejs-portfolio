import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

interface ChapterDividerProps {
  direction?: "left" | "right";
}

export const ChapterDivider = ({ direction = "left" }: ChapterDividerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion, isMobile } = useScenePreferences();

  useGSAP(
    () => {
      if (prefersReducedMotion || isMobile || !ref.current) return;

      gsap.fromTo(
        ".divider-glow",
        { scaleX: 0, opacity: 0.2 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.75,
          ease: "power2.out",
          transformOrigin: direction === "left" ? "left center" : "right center",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 90%",
            once: true,
          },
        }
      );
    },
    { scope: ref, dependencies: [prefersReducedMotion, isMobile, direction] }
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative mx-auto my-2 h-14 w-full max-w-7xl overflow-hidden px-5 sm:px-8 lg:px-10"
    >
      <div
        className={`divider-glow absolute inset-x-5 top-1/2 h-px bg-linear-to-r from-transparent via-[#06B6D4]/70 to-transparent sm:inset-x-8 lg:inset-x-10 ${
          direction === "left" ? "-rotate-[0.8deg]" : "rotate-[0.8deg]"
        }`}
      />
      <div
        className={`absolute inset-x-12 top-1/2 h-6 -translate-y-1/2 bg-linear-to-r from-transparent via-[#8B5CF6]/12 to-transparent blur-md ${
          direction === "left" ? "-rotate-[0.8deg]" : "rotate-[0.8deg]"
        }`}
      />
    </div>
  );
};
