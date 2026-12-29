export interface ChapterPreset {
  readonly index: number;
  readonly sceneSlot: number;
  readonly id: string;
  readonly episodeLabel: string;
  readonly label: string;
  readonly primaryColor: string;
  readonly secondaryColor: string;
}

export const CHAPTER_PRESETS: readonly ChapterPreset[] = [
  {
    index: 0,
    sceneSlot: 0,
    id: "home",
    episodeLabel: "Opening",
    label: "Hero",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 1,
    sceneSlot: 1,
    id: "intro-video",
    episodeLabel: "Chapter 01",
    label: "Intro",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 2,
    sceneSlot: 2,
    id: "about",
    episodeLabel: "Chapter 02",
    label: "About",
    primaryColor: "#F59E0B",
    secondaryColor: "#E50914",
  },
  {
    index: 3,
    sceneSlot: 4,
    id: "skills",
    episodeLabel: "Chapter 03",
    label: "Skills",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 4,
    sceneSlot: 3,
    id: "work",
    episodeLabel: "Chapter 04",
    label: "Experience",
    primaryColor: "#F59E0B",
    secondaryColor: "#E50914",
  },
  {
    index: 5,
    sceneSlot: 3,
    id: "projects",
    episodeLabel: "Chapter 05",
    label: "Projects",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 6,
    sceneSlot: 2,
    id: "education",
    episodeLabel: "Chapter 06",
    label: "Education",
    primaryColor: "#F59E0B",
    secondaryColor: "#E50914",
  },
  {
    index: 7,
    sceneSlot: 4,
    id: "certifications",
    episodeLabel: "Chapter 07",
    label: "Certifications",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
  {
    index: 8,
    sceneSlot: 5,
    id: "contact",
    episodeLabel: "Finale",
    label: "Contact",
    primaryColor: "#E50914",
    secondaryColor: "#F59E0B",
  },
] as const;

export const TOTAL_CHAPTERS = CHAPTER_PRESETS.length;
export const TOTAL_SCENE_SLOTS = 6;
