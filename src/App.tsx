import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChapterDivider } from "./components/ChapterDivider";
import { ChapterIndicator } from "./components/ChapterIndicator";
import { CinemaStage } from "./components/CinemaStage";
import { SceneErrorBoundary } from "./components/SceneErrorBoundary";
import { SmoothScrollProvider } from "./components/SmoothScrollProvider";
import { VideoSeoSchema } from "./components/VideoSeoSchema";
import { CHAPTER_PRESETS } from "./data/chapters";
import { useScenePreferences } from "./hooks/useScenePreferences";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Credentials } from "./sections/Credentials";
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

function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneIndexRef = useRef(0);
  const scrollProgressRef = useRef(0);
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
      // Global scroll progress ref read directly by parallax 3D scenes (zero React re-renders)
      ScrollTrigger.create({
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      // Drive active chapter (0..5) from ScrollTrigger onEnter / onEnterBack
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

      // Ensure Skills section also keeps the Orbital Particle Stream scene active
      const skillsEl = document.getElementById("skills");
      if (skillsEl) {
        ScrollTrigger.create({
          trigger: skillsEl,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => triggerSceneChange(4),
          onEnterBack: () => triggerSceneChange(4),
        });
      }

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

  const handleChapterJump = useCallback(
    (id: string, index: number) => {
      triggerSceneChange(index);
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [triggerSceneChange]
  );

  return (
    <MotionConfig reducedMotion="user">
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

          {/* SEO VideoObject structured data */}
          <VideoSeoSchema />

          {/* Compact floating 01 / 06 Chapter Indicator */}
          <ChapterIndicator
            activeIndex={activeChapter}
            onJump={handleChapterJump}
          />

          <main className="relative z-10 mx-auto max-w-7xl">
            <Navbar />

            <Hero />

            <ChapterDivider direction="right" />
            <div className="chapter-entry">
              <IntroVideo />
            </div>

            <ChapterDivider direction="left" />
            <div className="chapter-entry">
              <About />
            </div>

            <ChapterDivider direction="right" />
            <div className="chapter-entry">
              <Projects />
            </div>

            <ChapterDivider direction="left" />
            <div className="chapter-entry">
              <Skills />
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
