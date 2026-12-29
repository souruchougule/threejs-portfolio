import type { ChapterPreset } from "../data/chapters";
import type {
  ChapterConfig,
  ChapterSectionKey,
  NavLinkItem,
  PortfolioData,
} from "../data/portfolioData";

export const PORTFOLIO_STORAGE_KEY = "sourabh-portfolio-data-v1";

/**
 * Returns chapters sorted by their configured order value.
 */
export function getOrderedChapters(
  chapters: readonly ChapterConfig[]
): ChapterConfig[] {
  return [...chapters].sort((a, b) => a.order - b.order);
}

/**
 * Returns only visible chapters sorted in display order.
 */
export function getVisibleChapters(
  chapters: readonly ChapterConfig[]
): ChapterConfig[] {
  return getOrderedChapters(chapters).filter((chapter) => chapter.visible);
}

/**
 * Returns the 1-based display chapter number for a given section key
 * (Hero = Opening, Intro Video = Chapter 01, so the first visible configured
 * section starts at Chapter 02). Returns null if the chapter is hidden.
 */
export function getChapterDisplayNumber(
  chapters: readonly ChapterConfig[],
  key: ChapterSectionKey
): number | null {
  const visible = getVisibleChapters(chapters);
  const idx = visible.findIndex((chapter) => chapter.key === key);
  return idx === -1 ? null : idx + 2;
}

/**
 * Formats a chapter kicker label such as "Chapter 03 · Capabilities".
 */
export function formatChapterKicker(
  chapterNumber: number,
  kickerTitle: string
): string {
  const num = String(chapterNumber).padStart(2, "0");
  return kickerTitle.trim()
    ? `Chapter ${num} · ${kickerTitle.trim()}`
    : `Chapter ${num}`;
}

/**
 * Builds the full synced chapter preset sequence for the floating indicator,
 * CinemaStage 3D background slots, and GSAP ScrollTrigger registration.
 */
export function buildActiveChapterPresets(
  data: Pick<PortfolioData, "chapters" | "introVideo">
): ChapterPreset[] {
  const presets: ChapterPreset[] = [
    {
      index: 0,
      sceneSlot: 0,
      id: "home",
      episodeLabel: "Opening",
      label: "Hero",
      primaryColor: "#E50914",
      secondaryColor: "#F59E0B",
    },
  ];

  if (data.introVideo.enabled) {
    presets.push({
      index: presets.length,
      sceneSlot: 1,
      id: "intro-video",
      episodeLabel: "Chapter 01",
      label: "Intro",
      primaryColor: "#E50914",
      secondaryColor: "#F59E0B",
    });
  }

  const visibleChapters = getVisibleChapters(data.chapters);
  visibleChapters.forEach((chapter, idx) => {
    const displayNum = String(idx + 2).padStart(2, "0");
    presets.push({
      index: presets.length,
      sceneSlot: chapter.sceneSlot,
      id: chapter.id,
      episodeLabel: `Chapter ${displayNum}`,
      label: chapter.label,
      primaryColor: chapter.primaryColor,
      secondaryColor: chapter.secondaryColor,
    });
  });

  presets.push({
    index: presets.length,
    sceneSlot: 5,
    id: "contact",
    episodeLabel: "Finale",
    label: "Contact",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  });

  return presets;
}

/**
 * Builds synced top-navbar links matching Home, visible Chapters 2–7, and Contact.
 */
export function buildSyncedNavLinks(
  chapters: readonly ChapterConfig[]
): NavLinkItem[] {
  const links: NavLinkItem[] = [{ id: 1, name: "Home", href: "#home" }];

  getVisibleChapters(chapters).forEach((chapter) => {
    links.push({
      id: links.length + 1,
      name: chapter.navLabel,
      href: `#${chapter.id}`,
    });
  });

  links.push({
    id: links.length + 1,
    name: "Contact",
    href: "#contact",
  });

  return links;
}

/**
 * Reorders a chapter list by swapping the item at `fromIndex` with `toIndex`,
 * normalizing `order` sequentially from 1..N.
 */
export function moveChapter(
  chapters: readonly ChapterConfig[],
  key: ChapterSectionKey,
  direction: "up" | "down"
): ChapterConfig[] {
  const ordered = getOrderedChapters(chapters);
  const currentIndex = ordered.findIndex((chapter) => chapter.key === key);
  if (currentIndex === -1) return ordered;

  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= ordered.length) return ordered;

  const next = [...ordered];
  const [moved] = next.splice(currentIndex, 1);
  if (!moved) return ordered;
  next.splice(targetIndex, 0, moved);

  return next.map((chapter, index) => ({
    ...chapter,
    order: index + 1,
  }));
}

/**
 * Generates clean 1–2 letter initials for a company name fallback avatar.
 */
export function getCompanyInitials(company: string): string {
  const cleaned = company
    .replace(/\b(Pvt\.?|Ltd\.?|LLC|Inc\.?|Cooperation|Corp\.?|Corporation|Limited|Private)\b/gi, "")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim();

  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0] ?? "?").slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

/**
 * Safely validates and normalizes external or local URLs.
 * Returns empty string for empty input or unsafe protocols (e.g. javascript:).
 */
export function sanitizeUrl(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return "";
  }
}

/**
 * Returns a clean hostname label for display (e.g. "shadowfax.in").
 */
export function formatDisplayDomain(raw?: string): string {
  const safe = sanitizeUrl(raw);
  if (!safe || safe.startsWith("/") || safe.startsWith("#")) return "";
  try {
    return new URL(safe).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

/**
 * Merges persisted partial PortfolioData with defaults so new schema fields
 * never break older localStorage snapshots.
 */
export function mergePortfolioData(
  defaults: PortfolioData,
  stored: unknown
): PortfolioData {
  if (!stored || typeof stored !== "object") return defaults;
  const candidate = stored as Partial<PortfolioData>;

  const mergedChapters =
    Array.isArray(candidate.chapters) && candidate.chapters.length > 0
      ? defaults.chapters.map((defaultChapter) => {
          const override = candidate.chapters?.find(
            (c) => c?.key === defaultChapter.key
          );
          return override ? { ...defaultChapter, ...override } : defaultChapter;
        })
      : defaults.chapters;

  return {
    ...defaults,
    ...candidate,
    profile: {
      ...defaults.profile,
      ...(candidate.profile ?? {}),
      globeCoordinates: {
        ...defaults.profile.globeCoordinates,
        ...(candidate.profile?.globeCoordinates ?? {}),
      },
    },
    chapters: getOrderedChapters(mergedChapters),
    navLinks: buildSyncedNavLinks(mergedChapters),
    kpiMetrics: Array.isArray(candidate.kpiMetrics)
      ? candidate.kpiMetrics
      : defaults.kpiMetrics,
    skillCategories: Array.isArray(candidate.skillCategories)
      ? candidate.skillCategories
      : defaults.skillCategories,
    projects: Array.isArray(candidate.projects)
      ? candidate.projects
      : defaults.projects,
    experience: Array.isArray(candidate.experience)
      ? candidate.experience
      : defaults.experience,
    education: Array.isArray(candidate.education)
      ? candidate.education
      : defaults.education,
    certifications: Array.isArray(candidate.certifications)
      ? candidate.certifications
      : defaults.certifications,
    achievements: Array.isArray(candidate.achievements)
      ? candidate.achievements
      : defaults.achievements,
    languages: Array.isArray(candidate.languages)
      ? candidate.languages
      : defaults.languages,
    socialLinks: Array.isArray(candidate.socialLinks)
      ? candidate.socialLinks
      : defaults.socialLinks,
    contactSection: {
      ...defaults.contactSection,
      ...(candidate.contactSection ?? {}),
    },
    introVideo: {
      ...defaults.introVideo,
      ...(candidate.introVideo ?? {}),
    },
  };
}

/**
 * Loads saved portfolio data from localStorage safely.
 */
export function loadPortfolioData(defaults: PortfolioData): {
  data: PortfolioData;
  hasLocalChanges: boolean;
} {
  if (typeof window === "undefined") {
    return { data: defaults, hasLocalChanges: false };
  }

  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return { data: defaults, hasLocalChanges: false };
    const parsed: unknown = JSON.parse(raw);
    return {
      data: mergePortfolioData(defaults, parsed),
      hasLocalChanges: true,
    };
  } catch {
    return { data: defaults, hasLocalChanges: false };
  }
}

/**
 * Serializes the live PortfolioData back into a complete, ready-to-commit
 * `src/data/portfolioData.ts` TypeScript file.
 */
export function serializePortfolioDataToTs(data: PortfolioData): string {
  const synced: PortfolioData = {
    ...data,
    chapters: getOrderedChapters(data.chapters),
    navLinks: buildSyncedNavLinks(data.chapters),
  };

  const jsonBody = JSON.stringify(synced, null, 2);

  return `/**
 * Centralized portfolio data for ${synced.profile.fullName}.
 *
 * Exported from the in-site Live Edit Box. Commit this file to
 * src/data/portfolioData.ts on GitHub to publish your changes permanently.
 */

export type SocialPlatform = "linkedin" | "github" | "email" | "phone";

export type ChapterSectionKey =
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "certifications";

export interface ChapterConfig {
  readonly key: ChapterSectionKey;
  readonly id: string;
  readonly navLabel: string;
  readonly label: string;
  readonly kickerTitle: string;
  readonly visible: boolean;
  readonly order: number;
  readonly sceneSlot: number;
  readonly primaryColor: string;
  readonly secondaryColor: string;
}

export interface NavLinkItem {
  readonly id: number;
  readonly name: string;
  readonly href: string;
}

export interface KpiMetric {
  readonly id: string;
  readonly value: string;
  readonly label: string;
  readonly detail: string;
}

export interface SkillCategory {
  readonly id: string;
  readonly category: string;
  readonly description: string;
  readonly items: readonly string[];
}

export interface ProjectTag {
  readonly id: number;
  readonly name: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly title: string;
  readonly desc: string;
  readonly subdesc: string;
  readonly highlights: readonly string[];
  readonly texture: string;
  readonly logo: string;
  readonly logoStyle: {
    readonly backgroundColor: string;
    readonly border: string;
    readonly boxShadow: string;
  };
  readonly spotlight: string;
  readonly tags: readonly ProjectTag[];
  readonly href?: string;
}

export type DeveloperAnimation = "idle" | "salute" | "clapping" | "victory";

export interface ExperienceItem {
  readonly id: number;
  readonly company: string;
  readonly role: string;
  readonly location: string;
  readonly duration: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly icon: string;
  readonly logoUrl?: string;
  readonly companyUrl?: string;
  readonly animation: DeveloperAnimation;
}

export interface EducationItem {
  readonly id: string;
  readonly institution: string;
  readonly degree: string;
  readonly duration: string;
}

export interface CertificationItem {
  readonly id: string;
  readonly title: string;
  readonly issuer?: string;
  readonly year?: string;
  readonly credentialUrl?: string;
}

export interface AchievementItem {
  readonly id: string;
  readonly title: string;
  readonly detail?: string;
  readonly year?: string;
}

export interface SocialLinkItem {
  readonly id: string;
  readonly name: string;
  readonly platform: SocialPlatform;
  readonly url: string;
  readonly label: string;
}

export interface IntroVideoConfig {
  readonly enabled: boolean;
  readonly title: string;
  readonly videoUrl: string;
  readonly posterUrl: string;
  readonly durationSeconds?: number;
  readonly transcript: string;
}

export interface PortfolioData {
  readonly profile: {
    readonly fullName: string;
    readonly shortName: string;
    readonly role: string;
    readonly headline: string;
    readonly tagline: string;
    readonly bio: string;
    readonly location: string;
    readonly email: string;
    readonly phone: string;
    readonly availability: string;
    readonly avatarUrl: string;
    readonly avatarAlt: string;
    readonly resumeUrl: string;
    readonly githubUsername: string;
    readonly globeCoordinates: {
      readonly lat: number;
      readonly lng: number;
      readonly label: string;
    };
  };
  readonly chapters: readonly ChapterConfig[];
  readonly navLinks: readonly NavLinkItem[];
  readonly kpiMetrics: readonly KpiMetric[];
  readonly skillCategories: readonly SkillCategory[];
  readonly projects: readonly ProjectItem[];
  readonly experience: readonly ExperienceItem[];
  readonly education: readonly EducationItem[];
  readonly certifications: readonly CertificationItem[];
  readonly achievements: readonly AchievementItem[];
  readonly languages: readonly string[];
  readonly socialLinks: readonly SocialLinkItem[];
  readonly contactSection: {
    readonly heading: string;
    readonly subtitle: string;
    readonly primaryCta: string;
    readonly copyEmailLabel: string;
    readonly copiedLabel: string;
    readonly callLabel: string;
  };
  readonly introVideo: IntroVideoConfig;
}

export const portfolioData: PortfolioData = ${jsonBody};
`;
}
