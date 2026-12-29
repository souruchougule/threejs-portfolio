import { useGSAP } from "@gsap/react";
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Suspense, useRef, useState } from "react";

import {
  CanvasLoader,
  CanvasLoaderOverlay,
} from "../components/CanvasLoader";
import { Developer } from "../components/Developer";
import { SceneErrorBoundary } from "../components/SceneErrorBoundary";
import { SpotlightCard } from "../components/SpotlightCard";
import {
  portfolioData,
  type DeveloperAnimation,
} from "../data/portfolioData";
import { useScenePreferences } from "../hooks/useScenePreferences";

gsap.registerPlugin(ScrollTrigger);

const ExperienceAvatarFallback = ({
  avatarUrl,
  avatarAlt,
  fullName,
  role,
}: {
  avatarUrl: string;
  avatarAlt: string;
  fullName: string;
  role: string;
}) => (
  <div className="flex h-full min-h-[20rem] flex-col items-center justify-center p-8 text-center">
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-white/15">
      <img
        src={avatarUrl}
        alt={avatarAlt}
        referrerPolicy="no-referrer"
        className="h-64 w-52 object-cover object-top"
      />
    </div>
    <p className="font-display text-lg font-semibold text-white">{fullName}</p>
    <p className="mt-1 text-sm text-white-600">{role}</p>
  </div>
);

export const Experience = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { experience, profile } = portfolioData;
  const { canRender3D, prefersReducedMotion, dpr } = useScenePreferences();

  const [animationName, setAnimationName] =
    useState<DeveloperAnimation>("idle");
  const [isSceneLoading, setIsSceneLoading] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current || !timelineRef.current) {
        return;
      }

      gsap.fromTo(
        ".exp-progress-line",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 75%",
            end: "bottom 75%",
            scrub: true,
          },
        }
      );

      gsap.from(".exp-item", {
        x: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section ref={sectionRef} className="c-space my-24" id="work">
      <div className="mb-12 space-y-2">
        <p className="section-kicker">Career Path</p>
        <h2 className="head-text">
          Work <span className="text-accent-gradient">Experience</span>
        </h2>
      </div>

      <div className="work-container">
        {/* Sticky 3D Developer Avatar */}
        <div className="work-canvas relative min-h-[24rem] overflow-hidden lg:sticky lg:top-24 lg:h-[32rem]">
          {canRender3D ? (
            <SceneErrorBoundary
              fallback={
                <ExperienceAvatarFallback
                  avatarUrl={profile.avatarUrl}
                  avatarAlt={profile.avatarAlt}
                  fullName={profile.fullName}
                  role={profile.role}
                />
              }
            >
              <CanvasLoaderOverlay visible={isSceneLoading} />

              <Canvas
                dpr={dpr}
                gl={{ antialias: true, powerPreference: "high-performance" }}
              >
                <ambientLight intensity={5.5} />
                <spotLight
                  position={[10, 10, 10]}
                  angle={0.18}
                  penumbra={1}
                  color="#E0F2FE"
                />
                <pointLight
                  position={[-6, 3, 4]}
                  intensity={22}
                  color="#06B6D4"
                />
                <pointLight
                  position={[6, 2, -3]}
                  intensity={22}
                  color="#8B5CF6"
                />
                <directionalLight position={[10, 10, 10]} intensity={1} />

                <OrbitControls
                  enableZoom={false}
                  maxPolarAngle={Math.PI / 2}
                />

                <Suspense
                  fallback={
                    <CanvasLoader onLoadingChange={setIsSceneLoading} />
                  }
                >
                  <Developer
                    position-y={-3}
                    scale={3}
                    animationName={
                      prefersReducedMotion ? "idle" : animationName
                    }
                  />
                </Suspense>
              </Canvas>
            </SceneErrorBoundary>
          ) : (
            <ExperienceAvatarFallback
              avatarUrl={profile.avatarUrl}
              avatarAlt={profile.avatarAlt}
              fullName={profile.fullName}
              role={profile.role}
            />
          )}
        </div>

        {/* Scroll-Progress Experience Timeline */}
        <div ref={timelineRef} className="relative pl-8 lg:col-span-8 sm:pl-10">
          {/* Base rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-3 top-2 w-px bg-white/10"
          />
          {/* Glowing ScrollTrigger progress line */}
          <div
            aria-hidden="true"
            className="exp-progress-line absolute bottom-2 left-3 top-2 w-0.5 rounded-full bg-linear-to-b from-[#06B6D4] via-[#60A5FA] to-[#8B5CF6] shadow-[0_0_16px_rgba(6,182,212,0.75)]"
            style={{ transformOrigin: "top center" }}
          />

          <div className="space-y-6">
            {experience.map(
              ({
                animation,
                company,
                duration,
                highlights,
                id,
                location,
                role,
                summary,
              }) => (
                <div
                  key={id}
                  className="exp-item relative"
                  onClick={() => setAnimationName(animation)}
                  onPointerOver={() => setAnimationName(animation)}
                  onPointerOut={() => setAnimationName("idle")}
                >
                  {/* Timeline node */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] top-7 size-3 rounded-full border-2 border-[#06B6D4] bg-[#07070B] shadow-[0_0_12px_rgba(6,182,212,0.8)] sm:-left-[33px]"
                  />

                  <SpotlightCard className="p-6 sm:p-7">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-xl font-bold text-white">
                            {company}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-[#06B6D4]">
                            {role}
                          </p>
                        </div>
                        <p className="text-xs font-medium tabular-nums text-white-500">
                          {location} &middot; {duration}
                        </p>
                      </div>

                      <p className="text-sm leading-relaxed text-white-700">
                        {summary}
                      </p>

                      <ul className="space-y-2 border-t border-white/8 pt-4 text-sm text-white-600">
                        {highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 size-1 shrink-0 rounded-full bg-white-500"
                            />
                            <span className="leading-relaxed">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </SpotlightCard>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
