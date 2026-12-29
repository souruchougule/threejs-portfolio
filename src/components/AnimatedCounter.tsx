import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedCounterProps {
  value: string;
  className?: string;
}

const parseMetricValue = (raw: string) => {
  const match = /^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/.exec(raw.trim());
  if (!match) {
    return null;
  }
  const prefix = match[1];
  const numericStr = match[2];
  const suffix = match[3];
  const target = Number.parseFloat(numericStr.replace(/,/g, ""));
  const hasCommas = numericStr.includes(",");
  const decimals = numericStr.includes(".")
    ? (numericStr.split(".")[1]?.length ?? 0)
    : 0;
  return { prefix, target, suffix, hasCommas, decimals };
};

export const AnimatedCounter = ({ value, className }: AnimatedCounterProps) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const parsed = parseMetricValue(value);
    if (!parsed) {
      el.textContent = value;
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      el.textContent = value;
      return;
    }

    const format = (num: number) => {
      const fixed = num.toFixed(parsed.decimals);
      if (!parsed.hasCommas) return `${parsed.prefix}${fixed}${parsed.suffix}`;
      const [intPart, decPart] = fixed.split(".");
      const formattedInt = Number(intPart).toLocaleString("en-US");
      return `${parsed.prefix}${formattedInt}${decPart ? `.${decPart}` : ""}${parsed.suffix}`;
    };

    const proxy = { current: 0 };
    const tween = gsap.to(proxy, {
      current: parsed.target,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        once: true,
      },
      onUpdate: () => {
        el.textContent = format(proxy.current);
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
};
