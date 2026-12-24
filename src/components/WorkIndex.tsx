"use client";

import { useCallback, useEffect, useState, type MouseEvent as ReactMouseEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { PROJECTS, type Project } from "@/data/site";
import { useSmoothScroll } from "@/components/SmoothScroll";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;
const PREVIEW_WIDTH = 320;
const PREVIEW_HEIGHT = 200;
const PREVIEW_OFFSET = 24;
const VIEWPORT_MARGIN = 16;

function ProjectVisual({
  project,
  compact = false,
}: {
  project: Project;
  compact?: boolean;
}) {
  if (project.image) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#EFECE6]">
        <Image
          src={project.image}
          alt={project.alt}
          fill
          sizes={compact ? "320px" : "(max-width: 768px) 100vw, 620px"}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#EFECE6] p-3.5 sm:p-4">
      <div className="flex items-center justify-between border-b border-[#D8D4CC] pb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55]">
        <span>CASE {project.index}</span>
        <span>{project.year}</span>
      </div>

      <div className="relative my-2.5 flex flex-1 items-center justify-center border border-[#D8D4CC]/75 bg-[#F7F5F0]/45 px-4 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#D8D4CC]/50"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#D8D4CC]/50"
        />
        <div className="relative z-10 border border-[#D8D4CC] bg-[#EFECE6] px-4 py-2.5">
          <span
            className={
              compact
                ? "block font-serif text-[20px] leading-[1.05] tracking-[-0.015em] text-[#111111]"
                : "block font-serif text-[26px] leading-[1.05] tracking-[-0.02em] text-[#111111] sm:text-[32px]"
            }
          >
            {project.title}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#D8D4CC] pt-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#5C5A55]">
        <span className="truncate">{project.platform}</span>
        <span className="shrink-0 pl-2">/images/work-{project.index}.jpg</span>
      </div>
    </div>
  );
}

export default function WorkIndex() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [canHoverPreview, setCanHoverPreview] = useState(false);

  const cursorX = useMotionValue(-999);
  const cursorY = useMotionValue(-999);
  const springX = useSpring(cursorX, { stiffness: 260, damping: 28, mass: 0.5 });
  const springY = useSpring(cursorY, { stiffness: 260, damping: 28, mass: 0.5 });

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHoverPreview(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const updatePreviewPosition = useCallback(
    (clientX: number, clientY: number) => {
      const maxX = window.innerWidth - PREVIEW_WIDTH - VIEWPORT_MARGIN;
      const maxY = window.innerHeight - PREVIEW_HEIGHT - VIEWPORT_MARGIN;

      const rawX = clientX + PREVIEW_OFFSET;
      const rawY = clientY - PREVIEW_HEIGHT / 2;

      const clampedX = Math.max(
        VIEWPORT_MARGIN,
        Math.min(rawX > maxX ? clientX - PREVIEW_WIDTH - PREVIEW_OFFSET : rawX, maxX)
      );
      const clampedY = Math.max(VIEWPORT_MARGIN, Math.min(rawY, maxY));

      cursorX.set(clampedX);
      cursorY.set(clampedY);
    },
    [cursorX, cursorY]
  );

  const handleRowEnter = (
    project: Project,
    event: ReactMouseEvent<HTMLButtonElement>
  ) => {
    if (!canHoverPreview || selectedProject) return;
    updatePreviewPosition(event.clientX, event.clientY);
    setHoveredProject(project);
  };

  const handleRowMove = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (!canHoverPreview || selectedProject) return;
    updatePreviewPosition(event.clientX, event.clientY);
  };

  const handleOpenProject = (project: Project) => {
    setHoveredProject(null);
    setSelectedProject(project);
  };

  const handleCloseDrawer = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const handleStartSimilar = () => {
    setSelectedProject(null);
    window.setTimeout(() => {
      scrollTo("#contact", -68);
      if (window.location.hash !== "#contact") {
        window.history.pushState(null, "", "#contact");
      }
    }, 80);
  };

  useEffect(() => {
    if (!selectedProject) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseDrawer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      start();
    };
  }, [selectedProject, stop, start, handleCloseDrawer]);

  return (
    <section
      id="work"
      className="relative -mt-px w-full scroll-mt-[68px] border-t border-[#D8D4CC] bg-[#F7F5F0] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Header Row */}
        <div className="mb-8 flex items-baseline justify-between gap-4 sm:mb-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
            SELECTED WORK
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
            {PROJECTS.length} PROJECTS
          </span>
        </div>

        {/* Desktop Column Labels */}
        <div className="hidden grid-cols-[56px_minmax(220px,1.5fr)_minmax(180px,1.15fr)_160px_68px_36px] items-center gap-4 pb-3 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5C5A55] md:grid">
          <span>No.</span>
          <span>Project</span>
          <span>Discipline</span>
          <span>Platform</span>
          <span className="text-right">Year</span>
          <span className="sr-only">Open case study</span>
        </div>

        {/* Hairline Index Table */}
        <div
          className="border-t border-[#D8D4CC]"
          onMouseLeave={() => setHoveredProject(null)}
        >
          {PROJECTS.map((project, idx) => (
            <motion.button
              key={project.id}
              type="button"
              onClick={() => handleOpenProject(project)}
              onMouseEnter={(e) => handleRowEnter(project, e)}
              onMouseMove={handleRowMove}
              onFocus={() => setHoveredProject(null)}
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.04,
                ease: EDITORIAL_EASE,
              }}
              aria-label={`Open case study for ${project.title}`}
              className="group w-full cursor-pointer border-b border-[#D8D4CC] bg-[#F7F5F0] text-left transition-colors duration-200 hover:bg-[#EFECE6] focus:outline-none focus-visible:bg-[#EFECE6]"
            >
              {/* Desktop Row */}
              <div className="hidden grid-cols-[56px_minmax(220px,1.5fr)_minmax(180px,1.15fr)_160px_68px_36px] items-center gap-4 py-6 md:grid lg:py-7">
                <span className="font-mono text-[12px] tracking-[0.08em] text-[#5C5A55]">
                  {project.index}
                </span>

                <span className="font-serif text-[26px] font-normal leading-[1.05] tracking-[-0.015em] text-[#111111] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[6px] lg:text-[32px]">
                  {project.title}
                </span>

                <span className="font-sans text-[14.5px] leading-[1.4] text-[#5C5A55] transition-colors duration-200 group-hover:text-[#111111]">
                  {project.discipline}
                </span>

                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
                  {project.platform}
                </span>

                <span className="text-right font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
                  {project.year}
                </span>

                <span className="flex justify-end text-[#5C5A55] transition-colors duration-200 group-hover:text-[#111111]">
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                </span>
              </div>

              {/* Mobile Stacked Row */}
              <div className="flex flex-col gap-2.5 py-5 md:hidden">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-[#5C5A55]">
                      {project.index}
                    </span>
                    <span className="font-serif text-[25px] leading-[1.06] tracking-[-0.015em] text-[#111111]">
                      {project.title}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-[#5C5A55]"
                    strokeWidth={1.5}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pl-[28px]">
                  <span className="font-sans text-[13.5px] text-[#5C5A55]">
                    {project.discipline}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5C5A55]">
                    {project.platform} / {project.year}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Cursor-Following Floating Preview (Desktop Fine Pointer Only) */}
      <AnimatePresence>
        {canHoverPreview && hoveredProject && !selectedProject && (
          <motion.div
            key="work-floating-preview"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            style={{ x: springX, y: springY }}
            className="pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[16/10] w-[320px] rounded-[1px] border border-[#D8D4CC] bg-[#F7F5F0] p-1.5 lg:block"
          >
            <div className="h-full w-full overflow-hidden border border-[#D8D4CC]/75">
              <ProjectVisual project={hoveredProject} compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Over Case Study Quick-View Drawer */}
      <AnimatePresence>
        {selectedProject && (
          <div
            className="fixed inset-0 z-[70] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-drawer-title"
          >
            {/* Obsidian Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              onClick={handleCloseDrawer}
              className="fixed inset-0 bg-[#0D0D0D]/40"
              aria-hidden="true"
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
              data-lenis-prevent
              className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto rounded-none border-l border-[#D8D4CC] bg-[#F7F5F0]"
            >
              {/* Sticky Drawer Header */}
              <div className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between border-b border-[#D8D4CC] bg-[#F7F5F0]/95 px-6 backdrop-blur-sm sm:px-8">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
                  CASE STUDY / {selectedProject.index}
                </span>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Close case study drawer"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[1px] border border-[#D8D4CC] bg-[#F7F5F0] text-[#111111] transition-colors duration-200 hover:bg-[#EFECE6]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex flex-1 flex-col px-6 py-8 sm:px-8 sm:py-10">
                <h3
                  id="case-study-drawer-title"
                  className="font-serif text-[36px] font-normal leading-[1.02] tracking-[-0.02em] text-[#111111] sm:text-[46px]"
                >
                  {selectedProject.title}
                </h3>
                <p className="mt-4 max-w-[56ch] font-sans text-[15.5px] leading-[1.6] text-[#5C5A55]">
                  {selectedProject.summary}
                </p>

                {/* Metadata Strip */}
                <div className="mt-7 grid grid-cols-1 gap-px border border-[#D8D4CC] bg-[#D8D4CC] sm:grid-cols-3">
                  <div className="bg-[#F7F5F0] p-4">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55]">
                      Discipline
                    </span>
                    <span className="mt-1.5 block font-sans text-[13.5px] font-medium text-[#111111]">
                      {selectedProject.discipline}
                    </span>
                  </div>
                  <div className="bg-[#F7F5F0] p-4">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55]">
                      Platform
                    </span>
                    <span className="mt-1.5 block font-mono text-[12px] uppercase tracking-[0.06em] text-[#111111]">
                      {selectedProject.platform}
                    </span>
                  </div>
                  <div className="bg-[#F7F5F0] p-4">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55]">
                      Year
                    </span>
                    <span className="mt-1.5 block font-mono text-[12px] tracking-[0.06em] text-[#111111]">
                      {selectedProject.year}
                    </span>
                  </div>
                </div>

                {/* Visual Frame */}
                <div className="mt-7 aspect-[16/10] w-full rounded-none border border-[#D8D4CC] bg-[#F7F5F0] p-1.5">
                  <div className="h-full w-full overflow-hidden border border-[#D8D4CC]/75">
                    <ProjectVisual project={selectedProject} />
                  </div>
                </div>

                {/* Challenge / Build Breakdown */}
                <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#D8D4CC] pt-7 sm:grid-cols-2 sm:gap-8">
                  <div>
                    <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5C5A55]">
                      The Challenge
                    </span>
                    <p className="mt-3 font-sans text-[14.5px] leading-[1.62] text-[#111111]">
                      {selectedProject.challenge}
                    </p>
                  </div>
                  <div>
                    <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5C5A55]">
                      The Build
                    </span>
                    <p className="mt-3 font-sans text-[14.5px] leading-[1.62] text-[#111111]">
                      {selectedProject.build}
                    </p>
                  </div>
                </div>

                {/* 3-Cell Deliverable Strip */}
                <div className="mt-8 grid grid-cols-1 gap-px border border-[#D8D4CC] bg-[#D8D4CC] sm:grid-cols-3">
                  {selectedProject.metrics.map((metric) => (
                    <div key={metric.label} className="bg-[#EFECE6]/60 p-4">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55]">
                        {metric.label}
                      </span>
                      <span className="mt-1.5 block font-sans text-[14px] font-medium text-[#111111]">
                        {metric.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Bar */}
                <div className="mt-auto pt-8">
                  <div className="flex flex-wrap items-center gap-3 border-t border-[#D8D4CC] pt-7">
                  <button
                    type="button"
                    onClick={handleStartSimilar}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-[1px] border border-[#0D0D0D] bg-[#0D0D0D] px-5 py-3 font-sans text-[13px] font-medium text-[#F7F5F0] transition-colors duration-200 hover:bg-[#F7F5F0] hover:text-[#0D0D0D]"
                  >
                    <span>Start a similar project</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>

                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-[1px] border border-[#D8D4CC] bg-[#F7F5F0] px-5 py-3 font-sans text-[13px] font-medium text-[#111111] transition-colors duration-200 hover:bg-[#EFECE6]"
                    >
                      <span>Visit live site</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
