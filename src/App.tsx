import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChapterDivider } from "./components/ChapterDivider";
import { ChapterIndicator } from "./components/ChapterIndicator";
import { SceneErrorBoundary } from "./components/SceneErrorBoundary";
import { SceneStage } from "./components/SceneStage";
import { SmoothScrollProvider } from "./components/SmoothScrollProvider";
import { CHAPTER_PRESETS } from "./data/chapters";
import { useScenePreferences } from "./hooks/useScenePreferences";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Credentials } from "./sections/Credentials";
import { Experience } from "./sections/Experience";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/Hero";
import { Navbar } from "./sections/Navbar";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { StoryVideo } from "./sections/StoryVideo";

gsap.registerPlugin(ScrollTrigger);

const StageFallback = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050508]"
  >
    <div className="absolute -left-32 top-1/4 size-[32rem] rounded-full bg-[#06B6D4]/12 blur-[130px]" />
    <div className="absolute -right-32 bottom-1/4 size-[32rem] rounded-full bg-[#8B5CF6]/12 blur-[130px]" />
  </div>
);

function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneIndexRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);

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
      // Drive sceneIndex (0..4) from ScrollTrigger onEnter / onEnterBack on each chapter section
      CHAPTER_PRESETS.forEach((chapter) => {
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
    }, rootRef);

    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
      ctx.revert();
    };
  }, [triggerSceneChange, isMobile, prefersReducedMotion]);

  const handleChapterJump = useCallback((id: string, index: number) => {
    triggerSceneChange(index);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [triggerSceneChange]);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <div
          ref={rootRef}
          className="relative min-h-screen bg-[#050508] text-white-800"
        >
          {/* Persistent Scene-Driven 3D Stage */}
          {webglSupported ? (
            <SceneErrorBoundary fallback={<StageFallback />}>
              <SceneStage
                sceneIndexRef={sceneIndexRef}
                prefersReducedMotion={prefersReducedMotion}
                isMobile={isMobile}
                dpr={dpr}
              />
            </SceneErrorBoundary>
          ) : (
            <StageFallback />
          )}

          {/* Brief 0.35s cinematic scene-fade vignette when entering a new chapter */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-20 bg-[#050508] transition-opacity duration-[350ms] ${
              isTransitioning ? "opacity-25" : "opacity-0"
            }`}
          />

          {/* Compact floating 01 / 05 Chapter Indicator */}
          <ChapterIndicator
            activeIndex={activeChapter}
            onJump={handleChapterJump}
          />

          <main className="relative z-10 mx-auto max-w-7xl">
            <Navbar />

            <Hero />

            <ChapterDivider direction="right" />
            <div className="chapter-entry">
              <StoryVideo />
            </div>

            <ChapterDivider direction="left" />
            <div className="chapter-entry">
              <About />
              <Skills />
            </div>

            <ChapterDivider direction="right" />
            <div className="chapter-entry">
              <Projects />
            </div>

            <ChapterDivider direction="left" />
            <div className="chapter-entry">
              <Experience />
              <Credentials />
            </div>

            <ChapterDivider direction="right" />
            <div className="chapter-entry">
              <Contact />
            </div>

            <Footer />
          </main>
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

export default App;
