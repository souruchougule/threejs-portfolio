export interface ChapterPreset {
  readonly index: number;
  readonly id: string;
  readonly label: string;
  readonly position: readonly [number, number, number];
  readonly lookAt: readonly [number, number, number];
  /**
   * Morph weights for the procedural 3D stage:
   * - core: distorted torus-knot + glass icosahedron
   * - rings: wide glowing orbital rings
   * - wave: particle field morphing into a sinusoidal wave plane
   * - arc: pulled-back orbital constellation arc
   * - horizon: calm minimal horizon ribbon
   */
  readonly morph: {
    readonly core: number;
    readonly rings: number;
    readonly wave: number;
    readonly arc: number;
    readonly horizon: number;
  };
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly fogDensity: number;
}

export const CHAPTER_PRESETS: readonly ChapterPreset[] = [
  {
    index: 0,
    id: "home",
    label: "Intro",
    position: [0, 0.25, 8.2],
    lookAt: [0, 0, 0],
    morph: { core: 1.0, rings: 0.72, wave: 0.0, arc: 0.0, horizon: 0.0 },
    primaryColor: "#06B6D4",
    secondaryColor: "#8B5CF6",
    fogDensity: 0.04,
  },
  {
    index: 1,
    id: "story",
    label: "My Story",
    position: [2.6, 0.45, 7.1],
    lookAt: [-0.9, 0.15, 0],
    morph: { core: 0.82, rings: 0.92, wave: 0.12, arc: 0.0, horizon: 0.0 },
    primaryColor: "#38BDF8",
    secondaryColor: "#A855F7",
    fogDensity: 0.037,
  },
  {
    index: 2,
    id: "about",
    label: "About",
    position: [-3.8, 0.75, 7.8],
    lookAt: [1.1, 0.05, 0],
    morph: { core: 0.65, rings: 1.0, wave: 0.15, arc: 0.1, horizon: 0.0 },
    primaryColor: "#06B6D4",
    secondaryColor: "#38BDF8",
    fogDensity: 0.036,
  },
  {
    index: 3,
    id: "projects",
    label: "Projects",
    position: [3.9, 1.35, 8.6],
    lookAt: [-0.8, -0.35, 0],
    morph: { core: 0.28, rings: 0.45, wave: 1.0, arc: 0.0, horizon: 0.1 },
    primaryColor: "#8B5CF6",
    secondaryColor: "#06B6D4",
    fogDensity: 0.038,
  },
  {
    index: 4,
    id: "work",
    label: "Experience",
    position: [-1.4, 2.8, 12.2],
    lookAt: [0.3, -0.2, 0],
    morph: { core: 0.18, rings: 0.85, wave: 0.25, arc: 1.0, horizon: 0.22 },
    primaryColor: "#6366F1",
    secondaryColor: "#06B6D4",
    fogDensity: 0.03,
  },
  {
    index: 5,
    id: "contact",
    label: "Contact",
    position: [0, 0.65, 9.6],
    lookAt: [0, -0.6, 0],
    morph: { core: 0.05, rings: 0.25, wave: 0.08, arc: 0.15, horizon: 1.0 },
    primaryColor: "#0EA5E9",
    secondaryColor: "#8B5CF6",
    fogDensity: 0.044,
  },
] as const;

export const TOTAL_CHAPTERS = CHAPTER_PRESETS.length;
