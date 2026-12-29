import { useEffect } from "react";

import { usePortfolio } from "../context/PortfolioContext";

const SCHEMA_ELEMENT_ID = "intro-video-jsonld";

const toAbsoluteUrl = (pathOrUrl: string): string => {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${window.location.origin}${normalized}`;
};

/**
 * Injects Schema.org VideoObject structured data into <head> for the single Intro Video.
 */
export const VideoSeoSchema = () => {
  const { data } = usePortfolio();
  const { introVideo, profile } = data;

  useEffect(() => {
    const existing = document.getElementById(SCHEMA_ELEMENT_ID);
    if (!introVideo.enabled) {
      existing?.remove();
      return;
    }

    const schema: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: `${profile.fullName} — ${introVideo.title}`,
      description: profile.headline,
      thumbnailUrl: toAbsoluteUrl(introVideo.posterUrl),
      author: {
        "@type": "Person",
        name: profile.fullName,
        jobTitle: profile.role,
      },
      inLanguage: "en",
      url: `${window.location.origin}${window.location.pathname}#intro-video`,
    };

    if (introVideo.transcript.trim()) {
      schema.transcript = introVideo.transcript.trim();
    }

    if (introVideo.videoUrl.trim()) {
      schema.contentUrl = toAbsoluteUrl(introVideo.videoUrl);
    }

    const scriptEl =
      existing instanceof HTMLScriptElement
        ? existing
        : document.createElement("script");
    scriptEl.id = SCHEMA_ELEMENT_ID;
    scriptEl.type = "application/ld+json";
    scriptEl.textContent = JSON.stringify(schema);

    if (!existing) {
      document.head.appendChild(scriptEl);
    }

    return () => {
      document.getElementById(SCHEMA_ELEMENT_ID)?.remove();
    };
  }, [introVideo, profile.fullName, profile.headline, profile.role]);

  return null;
};
