import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useRef, type MouseEvent, type PropsWithChildren } from "react";

import { cn } from "../lib/utils";

interface SpotlightCardProps {
  className?: string;
  onClick?: () => void;
}

export const SpotlightCard = ({
  className,
  onClick,
  children,
}: PropsWithChildren<SpotlightCardProps>) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const opacity = useMotionValue(0);

  const borderGlow = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(6, 182, 212, 0.55), rgba(139, 92, 246, 0.35) 45%, transparent 75%)`;
  const innerGlow = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(6, 182, 212, 0.08), rgba(139, 92, 246, 0.04) 45%, transparent 70%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
    opacity.set(1);
  };

  const handleMouseLeave = () => {
    opacity.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-md transition-colors duration-300",
        onClick && "cursor-pointer",
        className
      )}
    >
      {/* Mouse-tracking gradient border highlight */}
      {!prefersReducedMotion && (
        <>
          <motion.div
            aria-hidden="true"
            style={{
              background: borderGlow,
              opacity,
              mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              maskComposite: "exclude",
              WebkitMaskComposite: "xor",
              padding: "1px",
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          />
          <motion.div
            aria-hidden="true"
            style={{ background: innerGlow, opacity }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          />
        </>
      )}

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
