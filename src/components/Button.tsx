import type { PropsWithChildren } from "react";

import { cn } from "../lib/utils";

interface ButtonProps {
  onClick?: () => void;
  href?: string;
  target?: "_blank" | "_self";
  rel?: string;
  download?: boolean;
  isBeam?: boolean;
  containerClass?: string;
}

export const Button = ({
  onClick,
  href,
  target,
  rel,
  download,
  children,
  isBeam = false,
  containerClass,
}: PropsWithChildren<ButtonProps>) => {
  const beam = isBeam && (
    <span className="relative flex size-3 shrink-0" aria-hidden="true">
      <span className="btn-ping motion-reduce:animate-none" />
      <span className="btn-ping_dot" />
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        download={download}
        className={cn("btn hover:opacity-85", containerClass)}
      >
        {beam}
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("btn hover:opacity-85", containerClass)}
    >
      {beam}
      {children}
    </button>
  );
};
