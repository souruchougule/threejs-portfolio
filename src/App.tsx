import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { ChapterDivider } from "./components/ChapterDivider";
import { ChapterIndicator } from "./components/ChapterIndicator";
import { CinemaStage } from "./components/CinemaStage";
import { OwnerGate } from "./components/OwnerGate";
import { SceneErrorBoundary } from "./components/SceneErrorBoundary";
import { SeoHeadSync } from "./components/SeoHeadSync";
import { SmoothScrollProvider } from "./components/SmoothScrollProvider";
import { VideoSeoSchema } from "./components/VideoSeoSchema";
import { PortfolioProvider, usePortfolio } from "./context/PortfolioContext";
import type { ChapterSectionKey } from "./data/portfolioData";
import { useScenePreferences } from "./hooks/useScenePreferences";
import { getVisibleChapters } from "./lib/portfolioEditor";
import { About } from "./sections/About";
import { Certifications } from "./sections/Certifications";
import { Contact } from "./sections/Contact";
import { Education } from "./sections/Education";
import { Experience } from "./sections/Experience";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/Hero";
import { IntroVideo } from "./sections/IntroVideo";
import { Navbar } from "./sections/Navbar";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";

gsap.registerPlugin(ScrollTrigger);

const StageFallback = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07070B]"
  >
    <div className="absolute -left-32 top-1/4 size-[32rem] rounded-full bg-[#E50914]/12 blur-[140px]" />
    <div className="absolute -right-32 bottom-1/4 size-[32rem] rounded-full bg-[#F59E0B]/12 blur-[140px]" />
  </div>
);

const SECTION_RENDERERS: Record<ChapterSectionKey, () => ReactNode> = {
  about: () => <About />,
  skills: () => <Skills />,
  experience: () => <Experience />,
  projects: () => <Projects />,
  education: () => <Education />,
  certifications: () => <Certifications />,
};

function PortfolioShell() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneIndexRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);

  const { data, activeChapters } = usePortfolio();
  const visibleChapters = useMemo(
    () => getVisibleChapters(data.chapters),
    [data.chapters]
  );

  const { isMobile, prefersReducedMotion, webglSupported, dpr } =
    useScenePreferences();

  const triggerSceneChange = useCallback(
    (index: number) => {
      if (sceneIndexRef.current === index) return;
      sceneIndexRef.current = index;
      setActiveChapter(index);

      if (!prefersReducedMotion && !isMobile) {
        setIsTransitioning(true);
        if (fadeTimerRef.current !== null) {
          window.clearTimeout(fadeTimerRef.current);
        }
        fadeTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
        }, 350);
      }
    },
    [prefersReducedMotion, isMobile]
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Global scroll progress ref read directly by parallax 3D scenes (zero React re-renders)
      ScrollTrigger.create({
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      // Drive active chapter index from ScrollTrigger matching synced Chapters order
      activeChapters.forEach((chapter) => {
        const sectionEl = document.getElementById(chapter.id);
        if (!sectionEl) return;

        ScrollTrigger.create({
          trigger: sectionEl,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => triggerSceneChange(chapter.index),
          onEnterBack: () => triggerSceneChange(chapter.index),
        });
      });

      // Subtle chapter clip-path wipe on desktop (lightweight fade on mobile)
      const chapterWrappers =
        gsap.utils.toArray<HTMLElement>(".chapter-entry");
      chapterWrappers.forEach((wrapper) => {
        if (prefersReducedMotion) return;

        gsap.fromTo(
          wrapper,
          isMobile
            ? { opacity: 0, y: 18 }
            : {
                opacity: 0.15,
                y: 26,
                clipPath: "inset(4% 0% 0% 0%)",
              },
          {
            opacity: 1,
            y: 0,
            ...(isMobile ? {} : { clipPath: "inset(0% 0% 0% 0%)" }),
            duration: isMobile ? 0.5 : 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: wrapper,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    }, rootRef);

    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
      ctx.revert();
    };
  }, [activeChapters, triggerSceneChange, isMobile, prefersReducedMotion]);

  const handleChapterJump = useCallback(
    (id: string, index: number) => {
      triggerSceneChange(index);
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [triggerSceneChange]
  );

  return (
    <SmoothScrollProvider>
      <div
        ref={rootRef}
        className="relative min-h-screen bg-[#07070B] text-white-800"
      >
        {/* Persistent Per-Section Moving 3D Background Stage */}
        {webglSupported ? (
          <SceneErrorBoundary fallback={<StageFallback />}>
            <CinemaStage
              sceneIndexRef={sceneIndexRef}
              scrollProgressRef={scrollProgressRef}
              chapters={activeChapters}
              prefersReducedMotion={prefersReducedMotion}
              isMobile={isMobile}
              dpr={dpr}
            />
          </SceneErrorBoundary>
        ) : (
          <StageFallback />
        )}

        {/* Brief 0.35s cinematic vignette dip when switching chapters */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-20 bg-[#07070B] transition-opacity duration-[350ms] ${
            isTransitioning ? "opacity-25" : "opacity-0"
          }`}
        />

        {/* Dynamic SEO head tags & Person JSON-LD + conditional VideoObject JSON-LD */}
        <SeoHeadSync />
        <VideoSeoSchema />

        {/* Synced floating Chapter Indicator */}
        <ChapterIndicator
          activeIndex={activeChapter}
          chapters={activeChapters}
          onJump={handleChapterJump}
        />

        <OwnerGate />

        <Navbar />

        <main className="relative z-10 mx-auto max-w-7xl">
          <Hero />

          {data.introVideo.enabled && (
            <>
              <ChapterDivider direction="right" />
              <div className="chapter-entry">
                <IntroVideo />
              </div>
            </>
          )}

          {visibleChapters.map((chapter, idx) => (
            <div key={chapter.key}>
              <ChapterDivider direction={idx % 2 === 0 ? "left" : "right"} />
              <div className="chapter-entry">
                {SECTION_RENDERERS[chapter.key]()}
              </div>
            </div>
          ))}

          <ChapterDivider
            direction={visibleChapters.length % 2 === 0 ? "left" : "right"}
          />
          <div className="chapter-entry">
            <Contact />
          </div>
        </main>

        <div className="relative z-10 mx-auto max-w-7xl">
          <Footer />
        </div>
      </div>
    </SmoothScrollProvider>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <PortfolioShell />
      </PortfolioProvider>
    </MotionConfig>
  );
}

export default App;
