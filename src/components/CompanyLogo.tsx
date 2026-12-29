import { useState } from "react";

import { getCompanyInitials, sanitizeUrl } from "../lib/portfolioEditor";

interface CompanyLogoProps {
  company: string;
  logoUrl?: string;
  sizeClassName?: string;
}

export const CompanyLogo = ({
  company,
  logoUrl,
  sizeClassName = "size-12",
}: CompanyLogoProps) => {
  const safeSrc = sanitizeUrl(logoUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showImage = Boolean(safeSrc) && failedSrc !== safeSrc;
  const initials = getCompanyInitials(company);

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/12 bg-linear-to-br from-[#E50914]/15 via-[#14141c] to-[#F59E0B]/15 shadow-[0_6px_20px_rgba(0,0,0,0.45)] ${sizeClassName}`}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={safeSrc}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(safeSrc)}
          className="size-full object-contain p-1.5"
        />
      ) : (
        <span className="font-display text-sm font-bold tracking-wider text-white">
          {initials}
        </span>
      )}
    </div>
  );
};
