import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { SafeImage } from "../components/SafeImage";
import { usePortfolio } from "../context/PortfolioContext";
import { useDocumentVisible } from "../hooks/useDocumentVisible";
import { useScenePreferences } from "../hooks/useScenePreferences";
import { resolveIntroVideoSource } from "../lib/videoUrl";

gsap.registerPlugin(ScrollTrigger);

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

export const IntroVideo = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { prefersReducedMotion } = useScenePreferences();
  const isPageVisible = useDocumentVisible();
  const { data, localIntroVideoPreview } = usePortfolio();
  const { introVideo, profile } = data;

  const effectiveUrl = localIntroVideoPreview?.url ?? introVideo.videoUrl.trim();
  const resolvedSource = resolveIntroVideoSource(effectiveUrl);
  const isDirectVideo = resolvedSource.kind === "video";
  const isYouTube = resolvedSource.kind === "youtube";
  const hasVideo = resolvedSource.kind !== "empty";
  const hasTranscript = introVideo.transcript.trim().length > 0;

  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);

  const hasMediaError =
    isDirectVideo && failedSrc !== null && failedSrc === resolvedSource.src;

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".intro-reveal", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!isDirectVideo || !video) return;
    video.playbackRate = playbackRate;
  }, [isDirectVideo, playbackRate]);

  useEffect(() => {
    const video = videoRef.current;
    if (!isDirectVideo || !video) return;
    video.muted = isMuted;
  }, [isDirectVideo, isMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!isDirectVideo || !video || isPageVisible) return;
    video.pause();
  }, [isDirectVideo, isPageVisible]);

  const handleSpeedChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextRate = Number.parseFloat(event.target.value);
    if (Number.isFinite(nextRate)) {
      setPlaybackRate(nextRate);
    }
  };

  if (!introVideo.enabled) return null;

  return (
    <section
      ref={sectionRef}
      id="intro-video"
      aria-labelledby="intro-video-heading"
      className="relative c-space my-20"
    >
      {/* Subtle radial glow synced with the RibbonsScene backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,rgba(229,9,20,0.12),rgba(245,158,11,0.05)_48%,transparent_78%)]"
      />

      <div className="mx-auto max-w-4xl space-y-6">
        {/* Clean Minimal Header */}
        <div className="intro-reveal flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="section-kicker">Chapter 01 &middot; Intro Video</p>
            <h2 id="intro-video-heading" className="head-text">
              {introVideo.title.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="text-accent-gradient">
                {introVideo.title.split(" ").slice(-1).join(" ")}
              </span>
            </h2>
          </div>

          {hasTranscript && (
            <button
              type="button"
              onClick={() => setIsTranscriptOpen((prev) => !prev)}
              aria-expanded={isTranscriptOpen}
              aria-controls="intro-transcript-panel"
              className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white-700 transition-colors hover:border-[#F59E0B]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
            >
              <span>{isTranscriptOpen ? "Hide Transcript" : "Show Transcript"}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`size-3.5 transition-transform duration-200 ${
                  isTranscriptOpen ? "rotate-180" : "rotate-0"
                }`}
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
        </div>

        {/* Single Front-and-Center Video Stage */}
        <div className="intro-reveal overflow-hidden rounded-2xl border border-white/12 bg-[#0A0A10] shadow-[0_30px_90px_rgba(0,0,0,0.7)]">
          {isYouTube ? (
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={resolvedSource.src}
                title={`${profile.fullName} — ${introVideo.title}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                className="size-full border-0"
              />
            </div>
          ) : hasVideo && !hasMediaError ? (
            <div>
              <div className="relative aspect-video w-full bg-black">
                <video
                  ref={videoRef}
                  src={resolvedSource.src}
                  poster={introVideo.posterUrl}
                  playsInline
                  preload="metadata"
                  controls
                  muted={isMuted}
                  onLoadedMetadata={(e) => {
                    e.currentTarget.playbackRate = playbackRate;
                  }}
                  onVolumeChange={(e) => {
                    setIsMuted(e.currentTarget.muted);
                  }}
                  onError={() => setFailedSrc(resolvedSource.src)}
                  aria-label={`${profile.fullName} — ${introVideo.title}`}
                  className="size-full object-cover"
                />
              </div>

              {/* Compact Mute Toggle & Playback Speed Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0A0A10]/95 px-4 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="flex h-9 items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 text-xs font-medium text-white-700 transition-colors hover:border-[#E50914]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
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
                  <span>{isMuted ? "Muted" : "Sound On"}</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="intro-playback-speed"
                    className="text-xs font-medium text-white-500"
                  >
                    Speed
                  </label>
                  <select
                    id="intro-playback-speed"
                    value={playbackRate}
                    onChange={handleSpeedChange}
                    aria-label="Playback speed"
                    className="h-9 cursor-pointer rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold tabular-nums text-white transition-colors hover:border-[#F59E0B]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
                  >
                    {PLAYBACK_SPEEDS.map((speed) => (
                      <option
                        key={speed}
                        value={speed}
                        className="bg-[#0A0A10] text-white"
                      >
                        {speed}x
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : (
            /* Minimal Poster Placeholder Card when videoUrl is empty or fails to load */
            <div className="relative flex aspect-video w-full flex-col justify-end overflow-hidden p-6 sm:p-10">
              <SafeImage
                src={introVideo.posterUrl}
                alt={`${profile.fullName} — ${introVideo.title} preview`}
                fallbackLabel={profile.fullName}
                className="pointer-events-none absolute inset-0 size-full object-cover object-top opacity-45"
                fallbackClassName="pointer-events-none absolute inset-0 size-full opacity-40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#07070B] via-[#07070B]/60 to-[#07070B]/25"
              />

              <div className="relative z-10 max-w-xl space-y-2.5">
                <p className="font-display text-xl font-bold text-white sm:text-2xl">
                  {hasMediaError ? "Video could not be loaded" : introVideo.title}
                </p>
                <p className="text-sm leading-relaxed text-white-700">
                  {hasMediaError
                    ? "Double-check the path or URL stored in introVideo.videoUrl inside src/data/portfolioData.ts."
                    : "Paste your exported video path (e.g. /videos/intro.mp4) or direct video URL into introVideo.videoUrl in src/data/portfolioData.ts to enable playback."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Optional Collapsible Transcript */}
        {hasTranscript && (
          <AnimatePresence initial={false}>
            {isTranscriptOpen && (
              <motion.div
                id="intro-transcript-panel"
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { height: 0, opacity: 0 }
                }
                animate={{ height: "auto", opacity: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { height: 0, opacity: 0 }
                }
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md"
              >
                <div className="max-h-80 overflow-y-auto px-6 py-5">
                  <p className="whitespace-pre-line font-body text-sm leading-relaxed text-white-700">
                    {introVideo.transcript}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
};
