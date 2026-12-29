import { useGSAP } from "@gsap/react";
import { Center, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Suspense, useEffect, useRef, useState } from "react";

import {
  CanvasLoader,
  CanvasLoaderOverlay,
} from "../components/CanvasLoader";
import { CaseStudyModal } from "../components/CaseStudyModal";
import { DemoComputer } from "../components/DemoComputer";
import { MagneticButton } from "../components/MagneticButton";
import { SceneErrorBoundary } from "../components/SceneErrorBoundary";
import { SpotlightCard } from "../components/SpotlightCard";
import { portfolioData, type ProjectItem } from "../data/portfolioData";
import { useScenePreferences } from "../hooks/useScenePreferences";
import { fetchGitHubRepos, type GitHubRepo } from "../lib/github";

gsap.registerPlugin(ScrollTrigger);

interface ProjectPreviewFallbackProps {
  title: string;
  texture: string;
  reducedMotion: boolean;
}

const ProjectPreviewFallback = ({
  title,
  texture,
  reducedMotion,
}: ProjectPreviewFallbackProps) => (
  <div className="flex h-full w-full items-center justify-center p-5">
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-white/10 bg-[#07070B] shadow-2xl">
      <div className="flex items-center gap-1.5 border-b border-white/8 bg-white/[0.03] px-3 py-2">
        <span className="size-2 rounded-full bg-white/25" />
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/10" />
        <span className="ml-2 truncate text-xs text-white-600">{title}</span>
      </div>
      <video
        key={texture}
        src={texture}
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        controls={reducedMotion}
        className="aspect-video w-full object-cover"
      />
    </div>
  </div>
);

export const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { projects, profile } = portfolioData;
  const { canRender3D, prefersReducedMotion, dpr } = useScenePreferences();

  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [isSceneLoading, setIsSceneLoading] = useState(false);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);

  const currentProject = projects[selectedProjectIndex];

  useEffect(() => {
    const username = profile.githubUsername.trim();
    if (!username) return;

    let cancelled = false;
    void fetchGitHubRepos(username)
      .then((data) => {
        if (!cancelled) setRepos(data);
      })
      .catch(() => {
        if (!cancelled) setRepos([]);
      });

    return () => {
      cancelled = true;
    };
  }, [profile.githubUsername]);

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      gsap.from(".project-reveal", {
        y: 30,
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

  return (
    <section ref={sectionRef} className="c-space my-24" id="projects">
      <div className="project-reveal mb-12 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="section-kicker">Selected Work</p>
          <h2 className="head-text">
            Featured <span className="text-accent-gradient">Projects</span>
          </h2>
        </div>
        <p className="text-sm text-white-500">
          Select a project to preview in 3D or inspect its case study
        </p>
      </div>

      {/* Bento Project Cards with Mouse-Tracking Spotlight Borders */}
      <div className="project-reveal grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project, index) => {
          const isActive = index === selectedProjectIndex;
          return (
            <SpotlightCard
              key={project.id}
              onClick={() => setSelectedProjectIndex(index)}
              className={`flex h-full flex-col justify-between p-6 sm:p-7 ${
                isActive ? "border-[#06B6D4]/45 bg-white/[0.05]" : ""
              }`}
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="rounded-xl p-2.5"
                      style={project.logoStyle}
                    >
                      <img
                        src={project.logo}
                        alt=""
                        aria-hidden="true"
                        className="size-9"
                      />
                    </div>
                    <span className="text-xs font-medium tabular-nums text-white-500">
                      {String(index + 1).padStart(2, "0")} /{" "}
                      {String(projects.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {project.title}
                    </h3>
                    <p className="text-xs font-medium text-[#06B6D4]">
                      {project.tags.map((tag) => tag.name).join(" · ")}
                    </p>
                    <p className="text-sm leading-relaxed text-white-600">
                      {project.desc}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                  <span className="text-xs text-white-500">
                    {isActive ? "Showing in 3D viewer below" : "Click to preview"}
                  </span>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedProjectIndex(index);
                      setModalProject(project);
                    }}
                    className="text-sm font-semibold text-white transition-colors hover:text-[#06B6D4]"
                  >
                    Read Case Study &rarr;
                  </button>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Interactive 3D Monitor Showcase */}
      <div className="project-reveal mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SpotlightCard className="h-full p-6 sm:p-8">
            <div className="flex h-full flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider text-white-500 uppercase">
                  Active Showcase
                </p>
                <h3 className="font-display text-2xl font-bold text-white">
                  {currentProject.title}
                </h3>
                <p className="text-sm leading-relaxed text-white-600">
                  {currentProject.subdesc}
                </p>
                <ul className="space-y-2.5 pt-2 text-sm text-white-700">
                  {currentProject.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-to-r from-[#06B6D4] to-[#8B5CF6]"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <MagneticButton
                  onClick={() => setModalProject(currentProject)}
                  className="w-full bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] text-white sm:w-auto"
                >
                  Open Full Case Study
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </div>

        <div className="relative h-96 min-h-[24rem] overflow-hidden rounded-2xl glass-card lg:col-span-7 lg:h-[29rem]">
          {canRender3D ? (
            <SceneErrorBoundary
              fallback={
                <ProjectPreviewFallback
                  title={currentProject.title}
                  texture={currentProject.texture}
                  reducedMotion={prefersReducedMotion}
                />
              }
            >
              <CanvasLoaderOverlay visible={isSceneLoading} />

              <Canvas
                dpr={dpr}
                gl={{ antialias: true, powerPreference: "high-performance" }}
              >
                <ambientLight intensity={Math.PI} />
                <directionalLight position={[10, 10, 5]} color="#E0F2FE" />
                <pointLight
                  position={[-6, 4, 4]}
                  intensity={18}
                  color="#8B5CF6"
                />

                <Center>
                  <Suspense
                    fallback={
                      <CanvasLoader onLoadingChange={setIsSceneLoading} />
                    }
                  >
                    <group
                      scale={2}
                      position={[0, -3, 0]}
                      rotation={[0, -0.1, 0]}
                    >
                      <DemoComputer
                        texture={currentProject.texture}
                        reducedMotion={prefersReducedMotion}
                      />
                    </group>
                  </Suspense>
                </Center>

                <OrbitControls
                  maxPolarAngle={Math.PI / 2}
                  enableZoom={false}
                />
              </Canvas>
            </SceneErrorBoundary>
          ) : (
            <ProjectPreviewFallback
              title={currentProject.title}
              texture={currentProject.texture}
              reducedMotion={prefersReducedMotion}
            />
          )}
        </div>
      </div>

      {/* Optional public GitHub repositories when githubUsername is set */}
      {repos.length > 0 && (
        <div className="mt-12">
          <h3 className="font-display text-xl font-semibold text-white">
            Public GitHub Repositories
          </h3>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo) => (
              <SpotlightCard key={repo.id} className="p-5">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex h-full flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display font-semibold text-white">
                      {repo.name}
                    </p>
                    {repo.language && (
                      <span className="shrink-0 text-xs text-[#06B6D4]">
                        {repo.language}
                      </span>
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-sm text-white-600">{repo.description}</p>
                  )}
                  <p className="mt-auto text-xs tabular-nums text-white-500">
                    {repo.stargazers_count} stars
                  </p>
                </a>
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}

      {/* Smooth Framer Motion Case Study Modal */}
      <CaseStudyModal
        project={modalProject}
        onClose={() => setModalProject(null)}
      />
    </section>
  );
};
