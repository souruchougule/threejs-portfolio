import type { PortfolioData } from "../data/portfolioData";
import { sanitizeUrl } from "./portfolioEditor";

/**
 * Resolves a local path or URL into an absolute HTTP(S) URL.
 */
export function toAbsoluteUrl(pathOrUrl: string, origin: string): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const base = origin.replace(/\/+$/, "");
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${normalized}`;
}

/**
 * Converts a duration in seconds into an ISO 8601 duration string (e.g. "PT1M35S").
 * Returns an empty string when input is missing, zero, negative, or non-finite.
 */
export function formatIsoDuration(durationSeconds?: number): string {
  if (
    typeof durationSeconds !== "number" ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0
  ) {
    return "";
  }

  const total = Math.round(durationSeconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  let result = "PT";
  if (hours > 0) result += `${hours}H`;
  if (minutes > 0) result += `${minutes}M`;
  if (seconds > 0 || result === "PT") result += `${seconds}S`;
  return result;
}

/**
 * Truncates long descriptions cleanly at a word boundary for meta tags.
 */
export function buildMetaDescription(
  rawText: string,
  maxLength = 158
): string {
  const normalized = rawText.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cleanCut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cleanCut.replace(/[.,;:\s-]+$/, "")}…`;
}

/**
 * Builds the canonical document title from portfolio profile data.
 */
export function buildPageTitle(data: PortfolioData): string {
  const { fullName, role } = data.profile;
  return `${fullName} | ${role} Portfolio`;
}

/**
 * Builds a complete Schema.org Person JSON-LD object from portfolioData.
 */
export function buildPersonSchema(
  data: PortfolioData,
  origin: string,
  pageUrl: string
): Record<string, unknown> {
  const {
    profile,
    skillCategories,
    education,
    experience,
    socialLinks,
  } = data;

  const sameAs = new Set<string>();
  socialLinks.forEach((link) => {
    const url = link.url.trim();
    if (/^https?:\/\//i.test(url)) {
      const safe = sanitizeUrl(url);
      if (safe) sameAs.add(safe);
    }
  });

  const githubUser = profile.githubUsername.trim();
  if (githubUser) {
    sameAs.add(`https://github.com/${encodeURIComponent(githubUser)}`);
  }

  const knowsAbout = Array.from(
    new Set(
      skillCategories
        .flatMap((category) => category.items)
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );

  const alumniOf = education.map((edu) => ({
    "@type": "CollegeOrUniversity",
    name: edu.institution,
  }));

  const worksFor = experience.map((exp) => {
    const safeUrl = sanitizeUrl(exp.companyUrl);
    const org: Record<string, unknown> = {
      "@type": "Organization",
      name: exp.company,
    };
    if (safeUrl && /^https?:\/\//i.test(safeUrl)) {
      org.url = safeUrl;
    }
    return org;
  });

  const locationParts = profile.location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const address: Record<string, unknown> = {
    "@type": "PostalAddress",
  };
  if (locationParts[0]) address.addressLocality = locationParts[0];
  if (locationParts[1]) address.addressCountry = locationParts[1];

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    jobTitle: profile.role,
    description: profile.bio || profile.headline,
    url: pageUrl,
    image: toAbsoluteUrl(profile.avatarUrl, origin),
    email: profile.email ? `mailto:${profile.email}` : undefined,
    address,
    knowsAbout,
    alumniOf,
    worksFor,
  };

  if (sameAs.size > 0) {
    schema.sameAs = Array.from(sameAs);
  }

  if (profile.email.trim()) {
    schema.email = `mailto:${profile.email.trim()}`;
  } else {
    delete schema.email;
  }

  return schema;
}

/**
 * Builds a Schema.org VideoObject JSON-LD object only when introVideo is enabled
 * AND introVideo.videoUrl is populated.
 */
export function buildVideoObjectSchema(
  data: PortfolioData,
  origin: string,
  pageUrl: string
): Record<string, unknown> | null {
  const { introVideo, profile } = data;
  const videoUrl = introVideo.videoUrl.trim();
  if (!introVideo.enabled || !videoUrl) {
    return null;
  }

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${profile.fullName} — ${introVideo.title}`,
    description: buildMetaDescription(
      profile.headline || profile.bio,
      160
    ),
    thumbnailUrl: toAbsoluteUrl(
      introVideo.posterUrl || profile.avatarUrl,
      origin
    ),
    contentUrl: toAbsoluteUrl(videoUrl, origin),
    author: {
      "@type": "Person",
      name: profile.fullName,
      jobTitle: profile.role,
    },
    inLanguage: "en",
    url: `${pageUrl}#intro-video`,
  };

  const isoDuration = formatIsoDuration(introVideo.durationSeconds);
  if (isoDuration) {
    schema.duration = isoDuration;
  }

  if (introVideo.transcript.trim()) {
    schema.transcript = introVideo.transcript.trim();
  }

  return schema;
}

function upsertMetaTag(
  selector: string,
  attrName: "name" | "property",
  attrValue: string,
  content: string
): void {
  if (!content) return;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function upsertJsonLdScript(
  id: string,
  schema: Record<string, unknown> | null
): void {
  const existing = document.getElementById(id);
  if (!schema) {
    existing?.remove();
    return;
  }

  const scriptEl =
    existing instanceof HTMLScriptElement
      ? existing
      : document.createElement("script");
  scriptEl.id = id;
  scriptEl.type = "application/ld+json";
  scriptEl.textContent = JSON.stringify(schema);

  if (!existing) {
    document.head.appendChild(scriptEl);
  }
}

/**
 * Synchronizes document title, meta description, canonical URL, Open Graph,
 * Twitter Card tags, and Person JSON-LD from portfolioData.
 */
export function syncDocumentHead(data: PortfolioData): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const origin = window.location.origin;
  const pageUrl = `${origin}${window.location.pathname}`;
  const title = buildPageTitle(data);
  const description = buildMetaDescription(
    data.profile.bio || data.profile.headline,
    158
  );
  const imageUrl = toAbsoluteUrl(data.profile.avatarUrl, origin);
  const imageAlt =
    data.profile.avatarAlt || `${data.profile.fullName} — ${data.profile.role}`;

  document.title = title;
  upsertCanonicalLink(pageUrl);

  upsertMetaTag('meta[name="description"]', "name", "description", description);
  upsertMetaTag('meta[name="author"]', "name", "author", data.profile.fullName);

  upsertMetaTag('meta[property="og:type"]', "property", "og:type", "profile");
  upsertMetaTag('meta[property="og:title"]', "property", "og:title", title);
  upsertMetaTag(
    'meta[property="og:description"]',
    "property",
    "og:description",
    description
  );
  upsertMetaTag('meta[property="og:url"]', "property", "og:url", pageUrl);
  upsertMetaTag('meta[property="og:image"]', "property", "og:image", imageUrl);
  upsertMetaTag(
    'meta[property="og:image:alt"]',
    "property",
    "og:image:alt",
    imageAlt
  );
  upsertMetaTag(
    'meta[property="og:site_name"]',
    "property",
    "og:site_name",
    `${data.profile.fullName} Portfolio`
  );

  upsertMetaTag(
    'meta[name="twitter:card"]',
    "name",
    "twitter:card",
    "summary_large_image"
  );
  upsertMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
  upsertMetaTag(
    'meta[name="twitter:description"]',
    "name",
    "twitter:description",
    description
  );
  upsertMetaTag(
    'meta[name="twitter:image"]',
    "name",
    "twitter:image",
    imageUrl
  );
  upsertMetaTag(
    'meta[name="twitter:image:alt"]',
    "name",
    "twitter:image:alt",
    imageAlt
  );

  upsertJsonLdScript("person-jsonld", buildPersonSchema(data, origin, pageUrl));
}
