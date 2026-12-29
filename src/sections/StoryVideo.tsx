import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useMemo, useRef, useState } from "react";

import { SpotlightCard } from "../components/SpotlightCard";
import { portfolioData } from "../data/portfolioData";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

const SLIDESHOW_DURATION_MS = 6500;

const parseStartSeconds = (timeRange: string): number => {
  const startPart = timeRange.split(/[–-]/)[0]?.trim() ?? "0:00";
  const parts = startPart.split(":").map((p) => Number.parseInt(p, 10));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
};

const parseEndSeconds = (timeRange: string, fallback: number): number => {
  const endPart = timeRange.split(/[–-]/)[1]?.trim();
  if (!endPart) return fallback;
  const parts = endPart.split(":").map((p) => Number.parseInt(p, 10));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return fallback;
};

const getYouTubeEmbedUrl = (url: string, startSeconds: number): string | null => {
  const trimmed = url.trim();
  if (!trimmed) return null;

  let videoId: string;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.slice(1).split("/")[0] ?? "";
    } else if (parsed.pathname.includes("/embed/")) {
      videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] ?? "";
    } else if (parsed.pathname.includes("/shorts/")) {
      videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] ?? "";
    } else {
      videoId = parsed.searchParams.get("v") ?? "";
    }
  } catch {
    return null;
  }

  if (!videoId) return null;
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
    start: String(Math.max(0, startSeconds)),
  });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
};

export const StoryVideo = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const { storyVideo, profile } = portfolioData;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [isMuted, setIsMuted] = useState(true);
  const [segmentProgress, setSegmentProgress] = useState(0);

  const chapterBounds = useMemo(
    () =>
      storyVideo.chapters.map((chapter, idx) => {
        const start = parseStartSeconds(chapter.timeRange);
        const end = parseEndSeconds(chapter.timeRange, start + 20);
        return { start, end: Math.max(start + 1, end), idx };
      }),
    [storyVideo.chapters]
  );

  const hasVideo = storyVideo.videoUrl.trim().length > 0;
  const isMp4 = hasVideo && storyVideo.videoType === "mp4";
  const isYouTube = hasVideo && storyVideo.videoType === "youtube";
  const activeChapter = storyVideo.chapters[activeIndex];
  const youtubeEmbedUrl = isYouTube
    ? getYouTubeEmbedUrl(
        storyVideo.videoUrl,
        chapterBounds[activeIndex]?.start ?? 0
      )
    : null;

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".story-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  // Sync slideshow timer in Smart Placeholder Mode
  useEffect(() => {
    if (hasVideo || !isPlaying || prefersReducedMotion) return;

    const tickMs = 50;
    const step = tickMs / SLIDESHOW_DURATION_MS;

    const timerId = window.setInterval(() => {
      setSegmentProgress((prev) => {
        if (prev + step >= 1) {
          setActiveIndex((current) => (current + 1) % storyVideo.chapters.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => {
      window.clearInterval(timerId);
    };
  }, [hasVideo, isPlaying, prefersReducedMotion, storyVideo.chapters.length]);

  // Sync native HTML5 video play/pause/mute state
  useEffect(() => {
    const video = videoRef.current;
    if (!isMp4 || !video) return;

    video.muted = isMuted;
    if (isPlaying) {
      void video.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      video.pause();
    }
  }, [isMp4, isPlaying, isMuted]);

  const handleSelectChapter = (index: number) => {
    setActiveIndex(index);
    setSegmentProgress(0);

    if (isMp4 && videoRef.current) {
      const targetStart = chapterBounds[index]?.start ?? 0;
      videoRef.current.currentTime = targetStart;
      if (isPlaying) {
        void videoRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      }
    }
  };

  const handleVideoTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const t = video.currentTime;
    const matched =
      chapterBounds.find((b) => t >= b.start && t < b.end) ??
      chapterBounds[chapterBounds.length - 1];

    if (!matched) return;
    if (matched.idx !== activeIndex) {
      setActiveIndex(matched.idx);
    }
    const ratio = (t - matched.start) / (matched.end - matched.start);
    setSegmentProgress(Math.min(1, Math.max(0, ratio)));
  };

  if (!storyVideo.enabled) return null;

  return (
    <section
      ref={sectionRef}
      id="story"
      className="relative c-space my-24"
    >
      {/* Subtle radial vignette pulse synced with the depth-of-field light ribbons scene */}
      <div
        aria-hidden="true"
        className="vignette-pulse pointer-events-none absolute -inset-x-8 -inset-y-12 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_65%_55%_at_40%_50%,rgba(229,9,20,0.14),rgba(245,158,11,0.06)_45%,transparent_75%)]"
      />

      <div className="story-reveal mb-12 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="section-kicker">Chapter 01 &middot; Visual Walkthrough</p>
          <h2 className="head-text">
            {storyVideo.sectionTitle.split(" ").slice(0, -2).join(" ")}{" "}
            <span className="text-accent-gradient">
              {storyVideo.sectionTitle.split(" ").slice(-2).join(" ")}
            </span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-white-600 sm:text-base">
            {storyVideo.subtitle}
          </p>
        </div>

        <p className="text-xs font-medium tabular-nums text-white-500">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(storyVideo.chapters.length).padStart(2, "0")} &middot;{" "}
          {activeChapter.timeRange}
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: 9:16 Vertical Story Reel Frame */}
        <div className="story-reveal flex justify-center lg:col-span-5">
          <div className="relative aspect-[9/16] w-full max-w-[330px] overflow-hidden rounded-[2rem] border border-white/15 bg-[#0A0A10] shadow-[0_30px_90px_rgba(229,9,20,0.18)] sm:max-w-[350px]">
            {/* Media Layer */}
            {isMp4 ? (
              <video
                ref={videoRef}
                src={storyVideo.videoUrl}
                poster={storyVideo.posterUrl}
                muted={isMuted}
                playsInline
                onTimeUpdate={handleVideoTimeUpdate}
                onEnded={() => setIsPlaying(false)}
                className="size-full object-cover"
              />
            ) : isYouTube && youtubeEmbedUrl ? (
              <iframe
                key={youtubeEmbedUrl}
                src={youtubeEmbedUrl}
                title={storyVideo.sectionTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full border-0"
              />
            ) : (
              /* Smart Placeholder Mode: Interactive Animated Visual-Story Slideshow */
              <div className="relative size-full overflow-hidden">
                <motion.img
                  key={`poster-${activeIndex}`}
                  src={storyVideo.posterUrl}
                  alt={profile.avatarAlt}
                  referrerPolicy="no-referrer"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { scale: 1.04, opacity: 0.72 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          scale: isPlaying ? 1.12 : 1.04,
                          opacity: 1,
                        }
                  }
                  transition={{
                    duration: isPlaying ? SLIDESHOW_DURATION_MS / 1000 : 0.45,
                    ease: "linear",
                  }}
                  className="size-full object-cover object-top"
                />

                {/* Accent tint wash per chapter */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-colors duration-700"
                  style={{
                    background: `radial-gradient(circle at 50% 25%, ${activeChapter.accentColor}2E 0%, transparent 60%)`,
                  }}
                />
              </div>
            )}

            {/* Readability Scrim (skip for interactive YouTube iframe body) */}
            {!isYouTube && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/70 via-transparent to-black/92"
              />
            )}

            {/* Top Segmented Story Progress Bars */}
            <div className="absolute inset-x-4 top-4 z-20 flex flex-col gap-3">
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${storyVideo.chapters.length}, minmax(0, 1fr))`,
                }}
              >
                {storyVideo.chapters.map((chapter, index) => {
                  const fillWidth =
                    index < activeIndex
                      ? 100
                      : index === activeIndex
                        ? Math.round(segmentProgress * 100)
                        : 0;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => handleSelectChapter(index)}
                      aria-label={`Jump to ${chapter.title}`}
                      className="group py-1.5"
                    >
                      <span className="block h-1 w-full overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/40">
                        <span
                          className="block h-full rounded-full transition-[width] duration-75"
                          style={{
                            width: `${fillWidth}%`,
                            backgroundColor: chapter.accentColor,
                          }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle placeholder hint when videoUrl is empty */}
              {!hasVideo && (
                <div className="w-fit rounded-md border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white-700 backdrop-blur-md">
                  Add your Google AI (.mp4) or YouTube intro video in Edit Mode
                </div>
              )}
            </div>

            {/* Bottom Synced Kinetic Captions & Glassmorphism Controls */}
            {!isYouTube && (
              <div className="absolute inset-x-0 bottom-0 z-20 space-y-4 p-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeChapter.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 14 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10 }
                    }
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-1.5"
                  >
                    <p
                      className="text-xs font-semibold tabular-nums tracking-wide"
                      style={{ color: activeChapter.accentColor }}
                    >
                      {activeChapter.timeRange}
                    </p>
                    <h3 className="font-display text-xl font-bold leading-tight text-white">
                      {activeChapter.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-white-700">
                      {activeChapter.caption}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Glassmorphism Player Controls */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/45 p-2 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={isPlaying ? "Pause story" : "Play story"}
                    className="flex h-9 items-center gap-2 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    {isPlaying ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="size-3.5"
                          aria-hidden="true"
                        >
                          <rect x="6" y="4" width="4" height="16" rx="1" />
                          <rect x="14" y="4" width="4" height="16" rx="1" />
                        </svg>
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="size-3.5"
                          aria-hidden="true"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((prev) => !prev)}
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-white-700 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {isMuted ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="size-4"
                        aria-hidden="true"
                      >
                        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                        <path d="m22 9-6 6M16 9l6 6" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="size-4"
                        aria-hidden="true"
                      >
                        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                    )}
                    <span>{isMuted ? "Muted" : "Sound"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Synchronized Interactive Chapter Cards */}
        <div className="story-reveal space-y-4 lg:col-span-7">
          {/* Interactive Chapter Selector Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {storyVideo.chapters.map((chapter, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={`${chapter.id}-tab`}
                  type="button"
                  onClick={() => handleSelectChapter(index)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? "border-transparent bg-[#E50914] text-white shadow-[0_6px_24px_rgba(229,9,20,0.35)]"
                      : "border-white/12 bg-white/[0.03] text-white-600 hover:border-[#F59E0B]/40 hover:text-white"
                  }`}
                >
                  {chapter.title}
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            {storyVideo.chapters.map((chapter, index) => {
              const isActive = index === activeIndex;
              return (
                <SpotlightCard
                  key={chapter.id}
                  onClick={() => handleSelectChapter(index)}
                  className={`p-5 transition-all duration-300 sm:p-6 ${
                    isActive
                      ? "border-white/25 bg-white/[0.06]"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                        {chapter.title}
                      </h3>
                      <span
                        className="text-xs font-semibold tabular-nums"
                        style={{ color: chapter.accentColor }}
                      >
                        {chapter.timeRange}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-white-600">
                      {chapter.caption}
                    </p>

                    {/* Active chapter inline progress track */}
                    <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-[width] duration-100"
                        style={{
                          width: `${
                            index < activeIndex
                              ? 100
                              : isActive
                                ? Math.round(segmentProgress * 100)
                                : 0
                          }%`,
                          backgroundColor: chapter.accentColor,
                        }}
                      />
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>

          {!hasVideo && (
            <p className="text-xs leading-relaxed text-white-500">
              To swap in your own intro clip, set{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 text-white-700">
                storyVideo.videoUrl
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 text-white-700">
                videoType
              </code>{" "}
              (<code className="text-white-700">&apos;mp4&apos;</code> or{" "}
              <code className="text-white-700">&apos;youtube&apos;</code>) in{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 text-white-700">
                src/data/portfolioData.ts
              </code>
              .
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
