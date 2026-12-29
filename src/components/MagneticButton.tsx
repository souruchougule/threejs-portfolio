import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useRef, type MouseEvent, type PropsWithChildren } from "react";

import { cn } from "../lib/utils";

interface MagneticButtonProps {
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  href?: string;
  target?: "_blank" | "_self";
  rel?: string;
  className?: string;
  strength?: number;
}

export const MagneticButton = ({
  onClick,
  href,
  target,
  rel,
  className,
  strength = 0.28,
  children,
}: PropsWithChildren<MagneticButtonProps>) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((event.clientX - centerX) * strength);
    y.set((event.clientY - centerY) * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const sharedClasses = cn("btn", className);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className="inline-flex"
    >
      {href ? (
        <a href={href} target={target} rel={rel} className={sharedClasses}>
          {children}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={sharedClasses}>
          {children}
        </button>
      )}
    </motion.div>
  );
};
