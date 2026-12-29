import { useState } from "react";

import { getCompanyInitials, sanitizeUrl } from "../lib/portfolioEditor";

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackClassName?: string;
  loading?: "eager" | "lazy";
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
}

/**
 * Renders an image with automatic error fallback so broken or missing URLs
 * always display a crisp branded initials badge instead of an empty box.
 */
export const SafeImage = ({
  src,
  alt,
  className = "",
  fallbackLabel,
  fallbackClassName = "",
  loading = "lazy",
  referrerPolicy = "no-referrer",
}: SafeImageProps) => {
  const safeSrc = sanitizeUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showFallback = !safeSrc || failedSrc === safeSrc;
  const initials = getCompanyInitials(fallbackLabel ?? alt);

  if (showFallback) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-linear-to-br from-[#E50914]/18 via-[#12121a] to-[#F59E0B]/18 text-white ${fallbackClassName || className}`}
      >
        <span className="font-display text-lg font-bold tracking-wider text-white/90">
          {initials}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      referrerPolicy={referrerPolicy}
      onError={() => setFailedSrc(safeSrc)}
      className={className}
    />
  );
};
