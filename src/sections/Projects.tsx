import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

import { CaseStudyModal } from "../components/CaseStudyModal";
import { MagneticButton } from "../components/MagneticButton";
import { SafeImage } from "../components/SafeImage";
import { SpotlightCard } from "../components/SpotlightCard";
import { TiltCard } from "../components/TiltCard";
import { usePortfolio } from "../context/PortfolioContext";
import type { ProjectItem } from "../data/portfolioData";
import { useDocumentVisible } from "../hooks/useDocumentVisible";
import { useScenePreferences } from "../hooks/useScenePreferences";
import { fetchGitHubRepos, type GitHubRepo } from "../lib/github";
import {
  formatChapterKicker,
  getChapterDisplayNumber,
} from "../lib/portfolioEditor";

gsap.registerPlugin(ScrollTrigger);

export const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { data } = usePortfolio();
  const { projects, profile, chapters } = data;
  const { prefersReducedMotion } = useScenePreferences();
  const isPageVisible = useDocumentVisible();

  const chapterConfig = chapters.find((c) => c.key === "projects");
  const chapterNum = getChapterDisplayNumber(chapters, "projects") ?? 5;
  const kicker = formatChapterKicker(
    chapterNum,
    chapterConfig?.kickerTitle ?? "Selected Work"
  );

  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);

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
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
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
    <section
      ref={sectionRef}
      className="c-space my-24"
      id={chapterConfig?.id ?? "projects"}
    >
      <div className="project-reveal mb-12 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="section-kicker">{kicker}</p>
          <h2 className="head-text">
            Featured <span className="text-accent-gradient">Projects</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm text-white-500">
          Widescreen case studies built from operational analytics, Python
          modeling, and global strategy work.
        </p>
      </div>

      {/* Episode-Style Widescreen Bento Project Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {projects.map((project, index) => {
          const isHovered = hoveredId === project.id;
          return (
            <div
              key={project.id}
              className="project-reveal h-full"
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <TiltCard maxTilt={5} className="h-full rounded-2xl">
                <SpotlightCard
                  onClick={() => setModalProject(project)}
                  className="flex h-full flex-col overflow-hidden p-0 transition-all duration-300"
                >
                  {/* Widescreen 16:9 Cinema Preview */}
                  <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-[#0A0A10]">
                    <video
                      src={project.texture}
                      muted
                      loop
                      playsInline
                      autoPlay={!prefersReducedMotion && isPageVisible}
                      controls={prefersReducedMotion}
                      className={`size-full object-cover transition-transform duration-700 ${
                        isHovered && !prefersReducedMotion
                          ? "scale-105"
                          : "scale-100"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#07070B] via-[#07070B]/25 to-transparent"
                    />

                    {/* Subtle bottom-left logo mark + episode index */}
                    <div className="pointer-events-none absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
                      <div
                        className="rounded-xl p-2 backdrop-blur-md"
                        style={project.logoStyle}
                      >
                        <SafeImage
                          src={project.logo}
                          alt={`${project.title} logo`}
                          fallbackLabel={project.title}
                          className="size-8 object-contain"
                          fallbackClassName="size-8 rounded-md text-xs"
                        />
                      </div>
                      <span className="font-display text-xs font-semibold tabular-nums tracking-[0.16em] text-[#F59E0B]">
                        EP {String(index + 1).padStart(2, "0")} /{" "}
                        {String(projects.length).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col justify-between gap-6 p-6 sm:p-7">
                    <div className="space-y-3">
                      <p className="text-xs font-medium tracking-wide text-[#F59E0B]">
                        {project.tags.map((tag) => tag.name).join(" · ")}
                      </p>

                      <h3 className="font-display text-2xl font-bold text-white">
                        {project.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-white-600">
                        {project.desc}
                      </p>

                      <ul className="space-y-2 border-t border-white/8 pt-4 text-sm text-white-700">
                        {project.highlights.slice(0, 3).map((highlight) => (
                          <li
                            key={highlight}
                            className="flex items-start gap-2.5"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-to-r from-[#E50914] to-[#F59E0B]"
                            />
                            <span className="leading-relaxed">{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-white/8 pt-4">
                      <MagneticButton
                        onClick={(event) => {
                          event.stopPropagation();
                          setModalProject(project);
                        }}
                        className="bg-linear-to-r from-[#E50914] to-[#F59E0B] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_28px_rgba(229,9,20,0.28)]"
                      >
                        Read Case Study &rarr;
                      </MagneticButton>
                      <span className="text-xs text-white-500">
                        Interactive brief
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              </TiltCard>
            </div>
          );
        })}
      </div>

      {/* Optional public GitHub repositories when githubUsername is set */}
      {repos.length > 0 && (
        <div className="mt-14">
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
                      <span className="shrink-0 text-xs text-[#F59E0B]">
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
