import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { usePortfolio } from "../context/PortfolioContext";
import type {
  AchievementItem,
  CertificationItem,
  ChapterSectionKey,
  EducationItem,
  ExperienceItem,
  KpiMetric,
  ProjectItem,
  SkillCategory,
} from "../data/portfolioData";
import {
  getOrderedChapters,
  moveChapter,
  sanitizeUrl,
  serializePortfolioDataToTs,
} from "../lib/portfolioEditor";
import { resolveIntroVideoSource } from "../lib/videoUrl";
import { CompanyLogo } from "./CompanyLogo";

type EditorTab =
  | "chapters"
  | "intro-video"
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "certifications"
  | "export";

const TABS: readonly { id: EditorTab; label: string }[] = [
  { id: "chapters", label: "Chapters" },
  { id: "intro-video", label: "Intro Video" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certs & Awards" },
  { id: "export", label: "Export TS" },
];

const inputClass =
  "w-full rounded-lg border border-white/12 bg-[#0b0b12] px-3 py-2 text-sm text-white placeholder:text-white-500 focus:border-[#E50914] focus:outline-none";

const labelClass = "mb-1 block text-xs font-medium text-white-600";

const smallBtnClass =
  "rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-white-700 transition-colors hover:border-[#F59E0B]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-35";

const dangerBtnClass =
  "rounded-lg border border-[#E50914]/35 bg-[#E50914]/10 px-2.5 py-1.5 text-xs font-medium text-[#ff6b72] transition-colors hover:bg-[#E50914]/20";

export const LiveEditModal = () => {
  const {
    data,
    hasLocalChanges,
    isEditorOpen,
    localIntroVideoPreview,
    setLocalIntroVideoFile,
    clearLocalIntroVideoPreview,
    closeEditor,
    lockOwner,
    updateData,
    resetData,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<EditorTab>("chapters");
  const [confirmReset, setConfirmReset] = useState(false);
  const videoFileInputRef = useRef<HTMLInputElement>(null);

  const resolvedIntroPreview = useMemo(
    () =>
      resolveIntroVideoSource(
        localIntroVideoPreview?.url ?? data.introVideo.videoUrl
      ),
    [localIntroVideoPreview?.url, data.introVideo.videoUrl]
  );

  const handleLocalVideoFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    setLocalIntroVideoFile(file);
    toast.success(`Previewing "${file.name}" for this session`);
    event.target.value = "";
  };

  const handleClearLocalVideo = () => {
    clearLocalIntroVideoPreview();
    if (videoFileInputRef.current) {
      videoFileInputRef.current.value = "";
    }
    toast.success("Cleared local video preview");
  };

  useEffect(() => {
    if (!isEditorOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeEditor();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isEditorOpen, closeEditor]);

  const orderedChapters = useMemo(
    () => getOrderedChapters(data.chapters),
    [data.chapters]
  );

  const exportedCode = useMemo(
    () => (activeTab === "export" ? serializePortfolioDataToTs(data) : ""),
    [activeTab, data]
  );

  const handleCopyExport = () => {
    const code = serializePortfolioDataToTs(data);
    void navigator.clipboard.writeText(code).then(
      () => toast.success("Copied updated portfolioData.ts to clipboard!"),
      () => toast.error("Could not copy automatically. Select & copy below.")
    );
  };

  const handleDownloadExport = () => {
    const code = serializePortfolioDataToTs(data);
    const blob = new Blob([code], { type: "text/typescript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "portfolioData.ts";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success("Downloaded portfolioData.ts");
  };

  const handleResetConfirm = () => {
    resetData();
    setConfirmReset(false);
    toast.success("Reset to src/data/portfolioData.ts defaults");
  };

  const handleToggleChapter = (key: ChapterSectionKey) => {
    updateData((prev) => ({
      ...prev,
      chapters: prev.chapters.map((chapter) =>
        chapter.key === key ? { ...chapter, visible: !chapter.visible } : chapter
      ),
    }));
  };

  const handleMoveChapter = (
    key: ChapterSectionKey,
    direction: "up" | "down"
  ) => {
    updateData((prev) => ({
      ...prev,
      chapters: moveChapter(prev.chapters, key, direction),
    }));
  };

  const handleAddKpi = () => {
    const newItem: KpiMetric = {
      id: `kpi-${Date.now()}`,
      value: "0+",
      label: "New Metric",
      detail: "Describe this metric impact.",
    };
    updateData((prev) => ({
      ...prev,
      kpiMetrics: [...prev.kpiMetrics, newItem],
    }));
  };

  const handleAddSkillCategory = () => {
    const newCat: SkillCategory = {
      id: `skill-${Date.now()}`,
      category: "New Skill Category",
      description: "Brief description of this capability.",
      items: ["Skill 1", "Skill 2"],
    };
    updateData((prev) => ({
      ...prev,
      skillCategories: [...prev.skillCategories, newCat],
    }));
  };

  const handleAddExperience = () => {
    const maxId = data.experience.reduce(
      (max, item) => Math.max(max, item.id),
      0
    );
    const newExp: ExperienceItem = {
      id: maxId + 1,
      company: "Company Name",
      role: "Role Title",
      location: data.profile.location,
      duration: "Month YYYY – Present",
      summary: "Concise overview of impact and ownership.",
      highlights: ["Key responsibility or measurable outcome."],
      icon: "/assets/grid1.png",
      logoUrl: "",
      companyUrl: "",
      animation: "idle",
    };
    updateData((prev) => ({
      ...prev,
      experience: [newExp, ...prev.experience],
    }));
  };

  const handleAddProject = () => {
    const newProject: ProjectItem = {
      id: `project-${Date.now()}`,
      title: "New Project",
      desc: "Short summary of what was built or analyzed.",
      subdesc: "Deeper context on methodology, tools, and business impact.",
      highlights: ["Key outcome or insight delivered."],
      texture: "/textures/project/project3.mp4",
      logo: "/assets/project-logo3.png",
      logoStyle: {
        backgroundColor: "#141822",
        border: "0.2px solid #232A3B",
        boxShadow: "0px 0px 40px 0px rgba(229,9,20,0.22)",
      },
      spotlight: "/assets/spotlight3.png",
      tags: [{ id: 1, name: "Analytics" }],
      href: "",
    };
    updateData((prev) => ({
      ...prev,
      projects: [...prev.projects, newProject],
    }));
  };

  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: "University Name",
      degree: "Degree – Specialization",
      duration: "YYYY – YYYY",
    };
    updateData((prev) => ({
      ...prev,
      education: [newEdu, ...prev.education],
    }));
  };

  const handleAddCertification = () => {
    const newCert: CertificationItem = {
      id: `cert-${Date.now()}`,
      title: "New Certification",
      issuer: "",
      year: "",
      credentialUrl: "",
    };
    updateData((prev) => ({
      ...prev,
      certifications: [...prev.certifications, newCert],
    }));
  };

  const handleAddAchievement = () => {
    const newAch: AchievementItem = {
      id: `ach-${Date.now()}`,
      title: "New Achievement",
      detail: "",
      year: "",
    };
    updateData((prev) => ({
      ...prev,
      achievements: [...prev.achievements, newAch],
    }));
  };

  return (
    <AnimatePresence>
      {isEditorOpen && (
        <motion.div
          key="live-edit-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeEditor}
          className="fixed inset-0 z-[110] flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="live-edit-title"
          data-lenis-prevent
        >
          <motion.div
            key="live-edit-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="flex h-full w-full max-w-3xl flex-col border-l border-white/12 bg-[#09090f] shadow-[-24px_0_80px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <h2
                    id="live-edit-title"
                    className="font-display text-lg font-bold text-white"
                  >
                    Live Edit Box
                  </h2>
                  {hasLocalChanges && (
                    <span className="rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/12 px-2 py-0.5 text-[11px] font-medium text-[#F59E0B]">
                      Saved locally
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-white-500">
                  Changes persist in browser localStorage. Use Export TS to
                  update <code className="text-white-700">portfolioData.ts</code>{" "}
                  for GitHub.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={lockOwner}
                  aria-label="Lock editor"
                  className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white-700 transition-colors hover:border-[#E50914]/70 hover:text-white"
                >
                  Lock
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("export")}
                  className="rounded-lg bg-linear-to-r from-[#E50914] to-[#F59E0B] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Export TS
                </button>
                <button
                  type="button"
                  onClick={closeEditor}
                  aria-label="Close Live Edit Box"
                  className="flex size-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white hover:border-[#E50914]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-4"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div
              className="flex gap-1.5 overflow-x-auto border-b border-white/8 bg-[#07070b] px-4 py-2.5 sm:px-6"
              role="tablist"
              aria-label="Portfolio editor sections"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#E50914] text-white"
                        : "text-white-600 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {activeTab === "chapters" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <p className="text-xs leading-relaxed text-white-600">
                      Reorder or toggle visibility for Chapters 2–7. The navbar
                      links, floating chapter indicator, and GSAP ScrollTrigger
                      order update automatically.
                    </p>
                    <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-xs font-medium text-white-700">
                      <input
                        type="checkbox"
                        checked={data.introVideo.enabled}
                        onChange={(e) =>
                          updateData((prev) => ({
                            ...prev,
                            introVideo: {
                              ...prev.introVideo,
                              enabled: e.target.checked,
                            },
                          }))
                        }
                        className="size-4 accent-[#E50914]"
                      />
                      Show Chapter 01 · Intro Video section
                    </label>
                  </div>

                  <div className="space-y-3">
                    {orderedChapters.map((chapter, idx) => (
                      <div
                        key={chapter.key}
                        className={`rounded-xl border p-4 transition-colors ${
                          chapter.visible
                            ? "border-white/12 bg-white/[0.03]"
                            : "border-white/6 bg-white/[0.01] opacity-65"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-display text-xs font-bold tabular-nums text-[#F59E0B]">
                              CH {String(idx + 2).padStart(2, "0")}
                            </span>
                            <span className="font-display text-sm font-semibold text-white">
                              {chapter.label}
                            </span>
                            <span className="text-xs text-white-500">
                              #{chapter.id}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={idx === 0}
                              aria-label={`Move ${chapter.label} up`}
                              onClick={() =>
                                handleMoveChapter(chapter.key, "up")
                              }
                              className={smallBtnClass}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === orderedChapters.length - 1}
                              aria-label={`Move ${chapter.label} down`}
                              onClick={() =>
                                handleMoveChapter(chapter.key, "down")
                              }
                              className={smallBtnClass}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleChapter(chapter.key)}
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                chapter.visible
                                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-300"
                                  : "border-white/12 bg-white/[0.04] text-white-500"
                              }`}
                            >
                              {chapter.visible ? "Visible" : "Hidden"}
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label className={labelClass}>Navbar label</label>
                            <input
                              type="text"
                              value={chapter.navLabel}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  chapters: prev.chapters.map((c) =>
                                    c.key === chapter.key
                                      ? { ...c, navLabel: e.target.value }
                                      : c
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Indicator label</label>
                            <input
                              type="text"
                              value={chapter.label}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  chapters: prev.chapters.map((c) =>
                                    c.key === chapter.key
                                      ? { ...c, label: e.target.value }
                                      : c
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Kicker subtitle</label>
                            <input
                              type="text"
                              value={chapter.kickerTitle}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  chapters: prev.chapters.map((c) =>
                                    c.key === chapter.key
                                      ? { ...c, kickerTitle: e.target.value }
                                      : c
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "intro-video" && (
                <div className="space-y-5">
                  <div className="space-y-4 rounded-xl border border-white/12 bg-white/[0.03] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-white">
                          Chapter 01 · Intro Video
                        </h3>
                        <p className="mt-0.5 text-xs text-white-500">
                          Supports local paths (<code>/intro.mp4</code>), direct{" "}
                          <code>.mp4</code> URLs, or YouTube links.
                        </p>
                      </div>
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-white-700">
                        <input
                          type="checkbox"
                          checked={data.introVideo.enabled}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              introVideo: {
                                ...prev.introVideo,
                                enabled: e.target.checked,
                              },
                            }))
                          }
                          className="size-4 accent-[#E50914]"
                        />
                        Enabled
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="editor-intro-title"
                          className={labelClass}
                        >
                          Title
                        </label>
                        <input
                          id="editor-intro-title"
                          type="text"
                          value={data.introVideo.title}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              introVideo: {
                                ...prev.introVideo,
                                title: e.target.value,
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="editor-intro-poster"
                          className={labelClass}
                        >
                          Poster URL
                        </label>
                        <input
                          id="editor-intro-poster"
                          type="text"
                          value={data.introVideo.posterUrl}
                          placeholder="/assets/..."
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              introVideo: {
                                ...prev.introVideo,
                                posterUrl: e.target.value,
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="editor-intro-url"
                        className={labelClass}
                      >
                        Video URL (<code>/intro.mp4</code>, direct{" "}
                        <code>.mp4</code>, or YouTube link)
                      </label>
                      <input
                        id="editor-intro-url"
                        type="text"
                        value={data.introVideo.videoUrl}
                        placeholder="/intro.mp4 or https://youtu.be/..."
                        onChange={(e) =>
                          updateData((prev) => ({
                            ...prev,
                            introVideo: {
                              ...prev.introVideo,
                              videoUrl: e.target.value,
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="editor-intro-transcript"
                        className={labelClass}
                      >
                        Transcript (optional)
                      </label>
                      <textarea
                        id="editor-intro-transcript"
                        rows={4}
                        value={data.introVideo.transcript}
                        placeholder="Optional plain-text transcript or captions..."
                        onChange={(e) =>
                          updateData((prev) => ({
                            ...prev,
                            introVideo: {
                              ...prev.introVideo,
                              transcript: e.target.value,
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Local .mp4 File Picker for Session-Only Preview */}
                  <div className="space-y-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.05] p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1">
                        <label
                          htmlFor="editor-intro-file"
                          className="block font-display text-sm font-semibold text-white"
                        >
                          Preview a local video file
                        </label>
                        <p className="text-xs leading-relaxed text-white-600">
                          Local file previews are session-only and are never
                          saved to <code>localStorage</code> or exported into{" "}
                          <code>portfolioData.ts</code>. For permanent hosting
                          after deployment, place your <code>.mp4</code> inside{" "}
                          <code>public/</code> (e.g., <code>/intro.mp4</code>)
                          or paste a hosted or Unlisted YouTube URL into{" "}
                          <strong>Video URL</strong> above, then export{" "}
                          <code>portfolioData.ts</code>.
                        </p>
                      </div>
                      {localIntroVideoPreview && (
                        <button
                          type="button"
                          onClick={handleClearLocalVideo}
                          className={`shrink-0 ${dangerBtnClass}`}
                        >
                          Clear preview
                        </button>
                      )}
                    </div>

                    <input
                      ref={videoFileInputRef}
                      id="editor-intro-file"
                      type="file"
                      accept="video/mp4,video/*"
                      onChange={handleLocalVideoFileChange}
                      className="block w-full cursor-pointer rounded-lg border border-white/12 bg-[#0b0b12] px-3 py-2 text-xs text-white-600 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#E50914] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#c50711]"
                    />

                    {localIntroVideoPreview && (
                      <p className="text-xs text-[#F59E0B]">
                        Session preview active:{" "}
                        <span className="font-medium text-white">
                          {localIntroVideoPreview.fileName}
                        </span>
                      </p>
                    )}

                    {resolvedIntroPreview.kind !== "empty" && (
                      <div className="overflow-hidden rounded-lg border border-white/12 bg-black">
                        <div className="aspect-video w-full">
                          {resolvedIntroPreview.kind === "youtube" ? (
                            <iframe
                              src={resolvedIntroPreview.src}
                              title={`Preview — ${data.introVideo.title}`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="size-full border-0"
                            />
                          ) : (
                            <video
                              key={resolvedIntroPreview.src}
                              src={resolvedIntroPreview.src}
                              poster={data.introVideo.posterUrl}
                              controls
                              playsInline
                              preload="metadata"
                              className="size-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "about" && (
                <div className="space-y-5">
                  <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <h3 className="font-display text-sm font-semibold text-white">
                      Profile Details
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Full name</label>
                        <input
                          type="text"
                          value={data.profile.fullName}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                fullName: e.target.value,
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Role</label>
                        <input
                          type="text"
                          value={data.profile.role}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, role: e.target.value },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Location</label>
                        <input
                          type="text"
                          value={data.profile.location}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                location: e.target.value,
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Availability</label>
                        <input
                          type="text"
                          value={data.profile.availability}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                availability: e.target.value,
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Executive Summary (Bio)</label>
                      <textarea
                        rows={4}
                        value={data.profile.bio}
                        onChange={(e) =>
                          updateData((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, bio: e.target.value },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-semibold text-white">
                        KPI Metrics ({data.kpiMetrics.length})
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddKpi}
                        className={smallBtnClass}
                      >
                        + Add KPI
                      </button>
                    </div>
                    {data.kpiMetrics.map((metric) => (
                      <div
                        key={metric.id}
                        className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label className={labelClass}>Value</label>
                            <input
                              type="text"
                              value={metric.value}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  kpiMetrics: prev.kpiMetrics.map((m) =>
                                    m.id === metric.id
                                      ? { ...m, value: e.target.value }
                                      : m
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Label</label>
                            <input
                              type="text"
                              value={metric.label}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  kpiMetrics: prev.kpiMetrics.map((m) =>
                                    m.id === metric.id
                                      ? { ...m, label: e.target.value }
                                      : m
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Detail</label>
                          <input
                            type="text"
                            value={metric.detail}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                kpiMetrics: prev.kpiMetrics.map((m) =>
                                  m.id === metric.id
                                    ? { ...m, detail: e.target.value }
                                    : m
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              updateData((prev) => ({
                                ...prev,
                                kpiMetrics: prev.kpiMetrics.filter(
                                  (m) => m.id !== metric.id
                                ),
                              }))
                            }
                            className={dangerBtnClass}
                          >
                            Remove KPI
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "skills" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-white">
                      Skill Categories ({data.skillCategories.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddSkillCategory}
                      className={smallBtnClass}
                    >
                      + Add Category
                    </button>
                  </div>

                  {data.skillCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div>
                        <label className={labelClass}>Category Name</label>
                        <input
                          type="text"
                          value={cat.category}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              skillCategories: prev.skillCategories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, category: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Description</label>
                        <input
                          type="text"
                          value={cat.description}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              skillCategories: prev.skillCategories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, description: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Skills (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={cat.items.join("\n")}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              skillCategories: prev.skillCategories.map((c) =>
                                c.id === cat.id
                                  ? {
                                      ...c,
                                      items: e.target.value
                                        .split("\n")
                                        .map((line) => line.trim())
                                        .filter(Boolean),
                                    }
                                  : c
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              skillCategories: prev.skillCategories.filter(
                                (c) => c.id !== cat.id
                              ),
                            }))
                          }
                          className={dangerBtnClass}
                        >
                          Remove Category
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "experience" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-white">
                      Experience Roles ({data.experience.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddExperience}
                      className={smallBtnClass}
                    >
                      + Add Role
                    </button>
                  </div>

                  {data.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <CompanyLogo
                          company={exp.company}
                          logoUrl={exp.logoUrl}
                          sizeClassName="size-11"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-semibold text-white">
                            {exp.company || "Company"}
                          </p>
                          <p className="truncate text-xs text-white-500">
                            Logo preview (falls back to initials if blank or
                            broken)
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Company</label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, company: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Role</label>
                          <input
                            type="text"
                            value={exp.role}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, role: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Location</label>
                          <input
                            type="text"
                            value={exp.location}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, location: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Duration</label>
                          <input
                            type="text"
                            value={exp.duration}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, duration: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            Company Logo URL / path (optional)
                          </label>
                          <input
                            type="text"
                            placeholder="/assets/company-logo.png or https://..."
                            value={exp.logoUrl ?? ""}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, logoUrl: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            Company Website URL (optional)
                          </label>
                          <input
                            type="text"
                            placeholder="https://www.company.com"
                            value={exp.companyUrl ?? ""}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, companyUrl: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                          {exp.companyUrl && !sanitizeUrl(exp.companyUrl) && (
                            <p className="mt-1 text-[11px] text-[#ff6b72]">
                              Enter a valid http(s) website URL.
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Summary</label>
                        <textarea
                          rows={2}
                          value={exp.summary}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, summary: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Highlights (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={exp.highlights.join("\n")}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? {
                                      ...item,
                                      highlights: e.target.value
                                        .split("\n")
                                        .map((line) => line.trim())
                                        .filter(Boolean),
                                    }
                                  : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              experience: prev.experience.filter(
                                (item) => item.id !== exp.id
                              ),
                            }))
                          }
                          className={dangerBtnClass}
                        >
                          Remove Role
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "projects" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-white">
                      Projects ({data.projects.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddProject}
                      className={smallBtnClass}
                    >
                      + Add Project
                    </button>
                  </div>

                  {data.projects.map((project) => (
                    <div
                      key={project.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Title</label>
                          <input
                            type="text"
                            value={project.title}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === project.id
                                    ? { ...p, title: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            Live / Repo Link (optional)
                          </label>
                          <input
                            type="text"
                            placeholder="https://..."
                            value={project.href ?? ""}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === project.id
                                    ? { ...p, href: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Description</label>
                        <textarea
                          rows={2}
                          value={project.desc}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === project.id
                                  ? { ...p, desc: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Extended Description
                        </label>
                        <textarea
                          rows={2}
                          value={project.subdesc}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === project.id
                                  ? { ...p, subdesc: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Tags (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={project.tags.map((t) => t.name).join(", ")}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === project.id
                                  ? {
                                      ...p,
                                      tags: e.target.value
                                        .split(",")
                                        .map((tag) => tag.trim())
                                        .filter(Boolean)
                                        .map((name, idx) => ({
                                          id: idx + 1,
                                          name,
                                        })),
                                    }
                                  : p
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Highlights (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={project.highlights.join("\n")}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === project.id
                                  ? {
                                      ...p,
                                      highlights: e.target.value
                                        .split("\n")
                                        .map((line) => line.trim())
                                        .filter(Boolean),
                                    }
                                  : p
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              projects: prev.projects.filter(
                                (p) => p.id !== project.id
                              ),
                            }))
                          }
                          className={dangerBtnClass}
                        >
                          Remove Project
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "education" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-white">
                      Education ({data.education.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddEducation}
                      className={smallBtnClass}
                    >
                      + Add Education
                    </button>
                  </div>

                  {data.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Institution</label>
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === edu.id
                                    ? { ...item, institution: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Duration</label>
                          <input
                            type="text"
                            value={edu.duration}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === edu.id
                                    ? { ...item, duration: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Degree</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              education: prev.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, degree: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              education: prev.education.filter(
                                (item) => item.id !== edu.id
                              ),
                            }))
                          }
                          className={dangerBtnClass}
                        >
                          Remove Education
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "certifications" && (
                <div className="space-y-6">
                  {/* Certifications */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-semibold text-white">
                        Certifications ({data.certifications.length})
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddCertification}
                        className={smallBtnClass}
                      >
                        + Add Certification
                      </button>
                    </div>
                    {data.certifications.map((cert) => (
                      <div
                        key={cert.id}
                        className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                      >
                        <div>
                          <label className={labelClass}>Title</label>
                          <input
                            type="text"
                            value={cert.title}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                certifications: prev.certifications.map((c) =>
                                  c.id === cert.id
                                    ? { ...c, title: e.target.value }
                                    : c
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className={labelClass}>
                              Issuer (optional)
                            </label>
                            <input
                              type="text"
                              value={cert.issuer ?? ""}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.map((c) =>
                                    c.id === cert.id
                                      ? { ...c, issuer: e.target.value }
                                      : c
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>
                              Year (optional)
                            </label>
                            <input
                              type="text"
                              value={cert.year ?? ""}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.map((c) =>
                                    c.id === cert.id
                                      ? { ...c, year: e.target.value }
                                      : c
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>
                            Credential URL (optional)
                          </label>
                          <input
                            type="text"
                            placeholder="https://..."
                            value={cert.credentialUrl ?? ""}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                certifications: prev.certifications.map((c) =>
                                  c.id === cert.id
                                    ? { ...c, credentialUrl: e.target.value }
                                    : c
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              updateData((prev) => ({
                                ...prev,
                                certifications: prev.certifications.filter(
                                  (c) => c.id !== cert.id
                                ),
                              }))
                            }
                            className={dangerBtnClass}
                          >
                            Remove Certification
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Achievements */}
                  <div className="space-y-3 border-t border-white/8 pt-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-semibold text-white">
                        Achievements ({data.achievements.length})
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddAchievement}
                        className={smallBtnClass}
                      >
                        + Add Achievement
                      </button>
                    </div>
                    {data.achievements.length === 0 && (
                      <p className="rounded-xl border border-dashed border-white/12 p-4 text-xs text-white-500">
                        No achievements listed yet. Click &ldquo;+ Add
                        Achievement&rdquo; to add awards, recognitions, or
                        milestones.
                      </p>
                    )}
                    {data.achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Title</label>
                            <input
                              type="text"
                              value={ach.title}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === ach.id
                                      ? { ...a, title: e.target.value }
                                      : a
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Year</label>
                            <input
                              type="text"
                              value={ach.year ?? ""}
                              onChange={(e) =>
                                updateData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === ach.id
                                      ? { ...a, year: e.target.value }
                                      : a
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>
                            Detail (optional)
                          </label>
                          <input
                            type="text"
                            value={ach.detail ?? ""}
                            onChange={(e) =>
                              updateData((prev) => ({
                                ...prev,
                                achievements: prev.achievements.map((a) =>
                                  a.id === ach.id
                                    ? { ...a, detail: e.target.value }
                                    : a
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              updateData((prev) => ({
                                ...prev,
                                achievements: prev.achievements.filter(
                                  (a) => a.id !== ach.id
                                ),
                              }))
                            }
                            className={dangerBtnClass}
                          >
                            Remove Achievement
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Languages */}
                  <div className="space-y-2 border-t border-white/8 pt-5">
                    <label className={labelClass}>
                      Languages (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={data.languages.join(", ")}
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          languages: e.target.value
                            .split(",")
                            .map((lang) => lang.trim())
                            .filter(Boolean),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {activeTab === "export" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-sm font-semibold text-white">
                      Export updated{" "}
                      <code className="text-[#F59E0B]">
                        src/data/portfolioData.ts
                      </code>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white-600">
                      Copy or download this generated TypeScript file and
                      replace <code>src/data/portfolioData.ts</code> in your
                      GitHub repository to save all browser edits permanently.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyExport}
                        className="rounded-lg bg-linear-to-r from-[#E50914] to-[#F59E0B] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Copy portfolioData.ts
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadExport}
                        className={smallBtnClass}
                      >
                        Download .ts file
                      </button>
                    </div>
                  </div>

                  <textarea
                    readOnly
                    aria-label="Generated portfolioData.ts source code"
                    value={exportedCode}
                    rows={18}
                    className="w-full rounded-xl border border-white/12 bg-[#050508] p-4 font-mono text-[11px] leading-relaxed text-white-700 focus:border-[#E50914] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#07070b] px-5 py-3.5 sm:px-6">
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white-600">
                    Reset all browser edits?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetConfirm}
                    className={dangerBtnClass}
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className={smallBtnClass}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  disabled={!hasLocalChanges}
                  className={smallBtnClass}
                >
                  Reset to Defaults
                </button>
              )}

              <button
                type="button"
                onClick={closeEditor}
                className="rounded-lg border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold text-white hover:border-[#F59E0B]/60"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
