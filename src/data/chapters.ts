export interface ChapterPreset {
  readonly index: number;
  readonly id: string;
  readonly episodeLabel: string;
  readonly label: string;
  readonly primaryColor: string;
  readonly secondaryColor: string;
}

export const CHAPTER_PRESETS: readonly ChapterPreset[] = [
  {
    index: 0,
    id: "home",
    episodeLabel: "Opening",
    label: "Hero",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 1,
    id: "story",
    episodeLabel: "Chapter 01",
    label: "Story",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 2,
    id: "about",
    episodeLabel: "Chapter 02",
    label: "About",
    primaryColor: "#F59E0B",
    secondaryColor: "#E50914",
  },
  {
    index: 3,
    id: "projects",
    episodeLabel: "Chapter 03",
    label: "Projects",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 4,
    id: "work",
    episodeLabel: "Chapter 04",
    label: "Experience",
    primaryColor: "#F59E0B",
    secondaryColor: "#E50914",
  },
  {
    index: 5,
    id: "contact",
    episodeLabel: "Finale",
    label: "Contact",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
] as const;

export const TOTAL_CHAPTERS = CHAPTER_PRESETS.length;
