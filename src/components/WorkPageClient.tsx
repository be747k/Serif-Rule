"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TransitionLink } from "@/components/PageTransition";
import { ArrowRight } from "lucide-react";
import {
  PROJECTS,
  WORK_CATEGORIES,
  type Project,
  type WorkFilter,
} from "@/data/projects";
import Navbar, { type NavSection } from "@/components/Navbar";
import Footer from "@/components/Footer";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";
import SectionReveal from "@/components/SectionReveal";

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;
const PREVIEW_W = 300;
const PREVIEW_H = 169;
const PREVIEW_OFFSET_X = 28;
const PREVIEW_OFFSET_Y = -92;

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dampVal(cur: number, target: number, lambda: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

function getPreviewTarget(clientX: number, clientY: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let tx = clientX + PREVIEW_OFFSET_X;
  if (tx + PREVIEW_W > vw - 20) {
    tx = clientX - PREVIEW_W - PREVIEW_OFFSET_X;
  }
  tx = clampVal(tx, 20, vw - PREVIEW_W - 20);
  const ty = clampVal(clientY + PREVIEW_OFFSET_Y, 84, vh - PREVIEW_H - 20);
  return { tx, ty };
}

type WorkViewMode = "list" | "grid" | "showcase";

function ListIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="3.5" width="14" height="1.6" fill="currentColor" />
      <rect x="2" y="8.2" width="14" height="1.6" fill="currentColor" />
      <rect x="2" y="12.9" width="14" height="1.6" fill="currentColor" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2.5" width="6" height="6" rx="0.8" fill="currentColor" />
      <rect x="10" y="2.5" width="6" height="6" rx="0.8" fill="currentColor" />
      <rect x="2" y="10" width="6" height="6" rx="0.8" fill="currentColor" />
      <rect x="10" y="10" width="6" height="6" rx="0.8" fill="currentColor" />
    </svg>
  );
}

function ShowcaseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2.5" width="14" height="9.5" rx="0.8" fill="currentColor" />
      <rect x="2" y="14" width="14" height="1.6" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

function ProjectPlate({
  project,
  idx,
  size = "grid",
  prefersReduced = false,
}: {
  project: Project;
  idx: number;
  size?: "compact" | "grid" | "showcase";
  prefersReduced?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isHoveredRef = useRef(false);
  const [hoverOffset, setHoverOffset] = useState(0);
  const [hoverDuration, setHoverDuration] = useState(0.85);
  const [isTallScroll, setIsTallScroll] = useState(false);

  const previewSrc =
    size === "compact"
      ? project.image ?? project.fullImage
      : project.fullImage ?? project.image;

  const hasSeparatePlaceholder =
    size !== "compact" && Boolean(project.fullImage && project.image);

  const measureAndScroll = useCallback(() => {
    if (prefersReduced || !previewSrc || size === "compact") return;
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img) return;
    const renderedHeight =
      img.naturalWidth > 0
        ? (img.naturalHeight / img.naturalWidth) * container.clientWidth
        : img.offsetHeight;
    const dist = Math.max(0, renderedHeight - container.clientHeight);
    if (dist > 4) {
      setIsTallScroll(true);
      setHoverDuration(Math.min(12, Math.max(3, dist / 220)));
      setHoverOffset(dist);
    } else {
      setIsTallScroll(false);
    }
  }, [prefersReduced, previewSrc, size]);

  const handlePlateEnter = useCallback(() => {
    isHoveredRef.current = true;
    measureAndScroll();
  }, [measureAndScroll]);

  const handlePlateMove = useCallback(() => {
    if (!isHoveredRef.current) {
      isHoveredRef.current = true;
    }
    if (hoverOffset === 0) {
      measureAndScroll();
    }
  }, [hoverOffset, measureAndScroll]);

  const handlePlateLeave = useCallback(() => {
    isHoveredRef.current = false;
    setHoverDuration(0.85);
    setHoverOffset(0);
  }, []);

  useEffect(() => {
    isHoveredRef.current = false;
    setHoverOffset(0);
    setIsTallScroll(false);
  }, [previewSrc]);

  const isItalicMark = idx % 2 === 1;
  const outerPad =
    size === "showcase" ? "p-4 sm:p-6" : size === "compact" ? "p-2" : "p-3";
  const innerPad =
    size === "showcase" ? "p-4 sm:p-6" : size === "compact" ? "p-2" : "p-3";
  const markClass =
    size === "showcase"
      ? "text-[clamp(2.4rem,4.8vw,4.6rem)]"
      : size === "compact"
        ? "text-[1.6rem]"
        : "text-[clamp(1.75rem,2.4vw,2.5rem)]";
  const ruleWidth =
    size === "showcase" ? "w-10" : size === "compact" ? "w-5" : "w-7";
  const metaSize =
    size === "showcase"
      ? "text-[12px]"
      : size === "compact"
        ? "text-[12px]"
        : "text-[12px]";

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePlateEnter}
      onPointerMove={handlePlateMove}
      onPointerLeave={handlePlateLeave}
      className="relative aspect-video w-full overflow-hidden rounded-[8px] border border-[#D2D2D7] transition-colors duration-300 group-hover:border-[#1D1D1F]"
      style={{
        backgroundColor: project.isDark ? "#1D1D1F" : "#F5F5F7",
        color: project.isDark ? "#FFFFFF" : "#1D1D1F",
      }}
    >
      {previewSrc ? (
        <div className="relative h-full w-full overflow-hidden">
          {hasSeparatePlaceholder && project.image && (
            <img
              src={project.image}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
            />
          )}
          <img
            ref={imgRef}
            src={previewSrc}
            alt={project.title}
            draggable={false}
            decoding={size === "compact" ? "sync" : "async"}
            onLoad={() => {
              if (isHoveredRef.current) {
                measureAndScroll();
              }
            }}
            className={`relative block h-auto w-full will-change-transform ${
              size === "compact" ? "min-h-full object-cover object-top" : ""
            } ${
              !isTallScroll
                ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                : ""
            }`}
            style={
              isTallScroll || hoverOffset > 0
                ? {
                    transform: `translate3d(0, -${hoverOffset.toFixed(1)}px, 0)`,
                    transition: `transform ${hoverDuration.toFixed(2)}s ${
                      hoverOffset > 0
                        ? "cubic-bezier(0.25, 0.1, 0.25, 1)"
                        : "cubic-bezier(0.22, 1, 0.36, 1)"
                    }`,
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div className={`relative h-full w-full ${outerPad}`}>
          <div
            className={`flex h-full w-full flex-col justify-between border ${innerPad}`}
            style={{
              borderColor: project.isDark ? "#3A3A3C" : "#D2D2D7",
            }}
          >
            {size !== "compact" && (
              <div
                className={`flex items-center justify-between gap-2 font-mono ${metaSize}`}
              >
                <span className="font-medium">{project.index}</span>
                <span
                  className="font-sans"
                  style={{
                    color: project.isDark ? "#86868B" : "#6E6E73",
                  }}
                >
                  {project.shortPlatform}
                </span>
              </div>
            )}

            <div className="flex flex-1 flex-col items-center justify-center px-2 text-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
              <span
                className={`mb-2.5 block h-px ${ruleWidth}`}
                style={{
                  backgroundColor: project.isDark ? "#3A3A3C" : "#D2D2D7",
                }}
              />
              <span
                className={`font-serif font-normal leading-[0.98] tracking-[-0.02em] ${markClass} ${
                  isItalicMark ? "italic" : ""
                }`}
              >
                {project.shortMark}
              </span>
              <span
                className={`mt-2.5 block h-px ${ruleWidth}`}
                style={{
                  backgroundColor: project.isDark ? "#3A3A3C" : "#D2D2D7",
                }}
              />
            </div>

            {size !== "compact" && (
              <div
                className={`flex items-center justify-between font-sans ${metaSize}`}
              >
                <span
                  className="font-mono tabular-nums"
                  style={{
                    color: project.isDark ? "#86868B" : "#6E6E73",
                  }}
                >
                  {project.year}
                </span>
                <span
                  style={{
                    color: project.isDark ? "#86868B" : "#6E6E73",
                  }}
                >
                  Case study
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function WorkPageContent() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [viewMode, setViewMode] = useState<WorkViewMode>("grid");
  const [activeFilter, setActiveFilter] = useState<WorkFilter>("All");
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const previewPosRef = useRef<{
    x: number;
    y: number;
    rot: number;
    initialized: boolean;
  }>({ x: 0, y: 0, rot: 0, initialized: false });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (inquiryOpen) {
      stop();
    } else {
      start();
    }
    return () => {
      start();
    };
  }, [inquiryOpen, stop, start]);

  useEffect(() => {
    if (viewMode !== "list") {
      setHoveredProjectId(null);
      previewPosRef.current.initialized = false;
    }
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== "list" || prefersReduced) return;

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [viewMode, prefersReduced]);

  useEffect(() => {
    if (viewMode !== "list" || prefersReduced || !hoveredProjectId) {
      previewPosRef.current.initialized = false;
      return;
    }

    let rafId = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      const el = previewWrapRef.current;
      if (el) {
        const dt =
          lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const { tx, ty } = getPreviewTarget(
          pointerRef.current.x,
          pointerRef.current.y
        );
        const state = previewPosRef.current;

        if (!state.initialized) {
          state.x = tx;
          state.y = ty;
          state.rot = 0;
          state.initialized = true;
        } else {
          state.x = dampVal(state.x, tx, 11, dt);
          state.y = dampVal(state.y, ty, 11, dt);
          const targetRot = clampVal((tx - state.x) * 0.035, -5.5, 5.5);
          state.rot = dampVal(state.rot, targetRot, 12, dt);
        }

        el.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotate(${state.rot.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [viewMode, prefersReduced, hoveredProjectId]);

  const categoryCounts = useMemo(() => {
    const counts: Record<WorkFilter, number> = {
      All: PROJECTS.length,
      "Shopify & D2C": 0,
      "Web & B2B": 0,
      "Brand & Editorial": 0,
    };
    for (const project of PROJECTS) {
      counts[project.workCategory] += 1;
    }
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.workCategory === activeFilter);
  }, [activeFilter]);

  const hoveredProject = useMemo(() => {
    if (!hoveredProjectId) return null;
    const idx = PROJECTS.findIndex((p) => p.id === hoveredProjectId);
    if (idx === -1) return null;
    return { project: PROJECTS[idx], idx };
  }, [hoveredProjectId]);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      if (section === "top") {
        scrollTo(0);
        return;
      }
      if (section === "contact") {
        scrollTo("#contact", 0);
      }
    },
    [scrollTo]
  );

  const viewOptions: { id: WorkViewMode; label: string; icon: ReactNode }[] = [
    { id: "list", label: "List view", icon: <ListIcon /> },
    { id: "grid", label: "Grid view", icon: <GridIcon /> },
    { id: "showcase", label: "Showcase view", icon: <ShowcaseIcon /> },
  ];

  return (
    <div id="top" className="min-h-screen w-full bg-[#FFFFFF] text-[#1D1D1F]">
      <Navbar
        onNavigate={handleNavigate}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      <main>
        {/* Monumental Display Header + 3-Mode View Switcher (#FFFFFF) */}
        <section className="mx-auto max-w-[1440px] px-6 pb-8 pt-[124px] max-md:pb-6 max-md:pt-[96px] sm:px-10 lg:px-14">
          <SectionReveal>
          <div className="flex items-end justify-between gap-6">
            <div>
              <h1 className="font-sans text-[clamp(3.6rem,10.5vw,9.2rem)] font-semibold leading-[0.88] tracking-[-0.055em] text-[#1D1D1F]">
                Work
              </h1>
            </div>

            <div
              role="group"
              aria-label="Switch project layout"
              className="flex shrink-0 items-center gap-1.5 pb-1 sm:pb-2"
            >
              {viewOptions.map((opt) => {
                const active = viewMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-cursor="link"
                    aria-label={opt.label}
                    aria-pressed={active}
                    onClick={() => setViewMode(opt.id)}
                    className={`cursor-pointer p-2 transition-colors duration-200 ${
                      active
                        ? "text-[#1D1D1F]"
                        : "text-[#86868B] hover:text-[#1D1D1F]"
                    }`}
                  >
                    {opt.icon}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slim Hairline Filter & Process Sub-Bar */}
          <div className="mt-8 flex items-center justify-between gap-4 overflow-x-auto border-t border-[#D2D2D7] pt-3">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex items-center gap-6"
            >
              {WORK_CATEGORIES.map((category) => {
                const active = activeFilter === category;
                const count = String(categoryCounts[category]).padStart(2, "0");
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    data-cursor="link"
                    aria-selected={active}
                    onClick={() => setActiveFilter(category)}
                    className={`inline-flex cursor-pointer items-baseline whitespace-nowrap border-b-2 pb-2 text-[13.5px] font-medium transition-colors duration-200 ${
                      active
                        ? "border-[#1D1D1F] text-[#1D1D1F]"
                        : "border-transparent text-[#6E6E73] hover:text-[#1D1D1F]"
                    }`}
                  >
                    <span>{category}</span>
                    <span className="ml-1.5 font-mono text-[12px] text-[#86868B]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <TransitionLink
              href="/process"
              data-cursor="link"
              className="hidden shrink-0 whitespace-nowrap pb-2 font-sans text-[13px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#0071E3] sm:inline-flex"
            >
              See how we build &rarr;
            </TransitionLink>
          </div>
          </SectionReveal>
        </section>

        {/* Archive Content (List / Grid / Showcase) */}
        <section
          id="work-list"
          aria-label="Selected work archive"
          className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14"
        >
          <AnimatePresence mode="wait">
            {viewMode === "list" && (
              <motion.div
                key={`list-${activeFilter}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.32,
                  ease: EASE_OUT_APPLE,
                }}
                className="relative pb-20 max-md:pb-14"
              >
                <div>
                  {filteredProjects.map((project, idx) => (
                    <SectionReveal
                      key={project.id}
                      delay={Math.min(idx * 40, 160)}
                    >
                    <div
                      onPointerEnter={(e) => {
                        pointerRef.current = { x: e.clientX, y: e.clientY };
                        if (!hoveredProjectId) {
                          const { tx, ty } = getPreviewTarget(
                            e.clientX,
                            e.clientY
                          );
                          previewPosRef.current = {
                            x: tx,
                            y: ty,
                            rot: 0,
                            initialized: true,
                          };
                          if (previewWrapRef.current) {
                            previewWrapRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(0deg)`;
                          }
                        }
                        setHoveredProjectId(project.id);
                      }}
                      onPointerMove={(e) => {
                        pointerRef.current = { x: e.clientX, y: e.clientY };
                      }}
                      onPointerLeave={() => {
                        setHoveredProjectId((prev) =>
                          prev === project.id ? null : prev
                        );
                      }}
                    >
                      <TransitionLink
                        href={`/work/${project.slug}`}
                        data-cursor="open"
                        onClick={() => setHoveredProjectId(null)}
                        className="group flex w-full cursor-pointer items-baseline justify-between gap-6 border-t border-[#D2D2D7] px-1 py-6 text-left transition-colors duration-200 hover:bg-[#F5F5F7]/60 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3] sm:px-2 sm:py-8"
                      >
                        <div className="flex min-w-0 items-baseline">
                          <span className="truncate font-sans text-[clamp(1.75rem,4.2vw,3.6rem)] font-normal leading-[1.06] tracking-[-0.035em] text-[#1D1D1F] transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 group-hover:text-[#0071E3]">
                            {project.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-baseline gap-6 text-right">
                          <span className="hidden font-sans text-[13.5px] text-[#6E6E73] transition-colors duration-200 group-hover:text-[#1D1D1F] sm:inline sm:text-[14px]">
                            {project.role}
                          </span>
                          <span className="whitespace-nowrap font-sans text-[13px] tabular-nums text-[#86868B]">
                            {project.year}
                          </span>
                        </div>
                      </TransitionLink>
                    </div>
                    </SectionReveal>
                  ))}
                  {filteredProjects.length > 0 && (
                    <div className="border-t border-[#D2D2D7]" />
                  )}
                </div>

                {/* Desktop Cursor-Following Hover Preview Plate */}
                <div
                  ref={previewWrapRef}
                  className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[300px] will-change-transform lg:block"
                >
                  <AnimatePresence>
                    {hoveredProject && !prefersReduced && (
                      <motion.div
                        key={hoveredProject.project.id}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{
                          duration: 0.24,
                          ease: EASE_OUT_APPLE,
                        }}
                        className="rounded-[8px] shadow-[0_24px_48px_rgba(0,0,0,0.16)]"
                      >
                        <ProjectPlate
                          project={hoveredProject.project}
                          idx={hoveredProject.idx}
                          size="compact"
                          prefersReduced={prefersReduced}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {viewMode === "grid" && (
              <motion.div
                key={`grid-${activeFilter}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.32,
                  ease: EASE_OUT_APPLE,
                }}
                className="grid grid-cols-1 gap-x-6 gap-y-10 pb-20 pt-8 max-md:pb-14 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filteredProjects.map((project, idx) => (
                  <SectionReveal key={project.id} delay={(idx % 2) * 70}>
                  <TransitionLink
                    href={`/work/${project.slug}`}
                    data-cursor="open"
                    className="group block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3]"
                  >
                    <ProjectPlate
                      project={project}
                      idx={idx}
                      size="grid"
                      prefersReduced={prefersReduced}
                    />
                    <div className="pt-3.5">
                      <h2 className="text-[19px] font-medium tracking-[-0.02em] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3]">
                        {project.title}
                      </h2>
                      <p className="mt-1 text-[13.5px] text-[#86868B]">
                        {project.role}
                      </p>
                    </div>
                  </TransitionLink>
                  </SectionReveal>
                ))}
              </motion.div>
            )}

            {viewMode === "showcase" && (
              <motion.div
                key={`showcase-${activeFilter}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.32,
                  ease: EASE_OUT_APPLE,
                }}
                className="space-y-14 pb-20 pt-8 max-md:pb-14 sm:space-y-20"
              >
                {filteredProjects.map((project, idx) => (
                  <SectionReveal key={project.id}>
                  <TransitionLink
                    href={`/work/${project.slug}`}
                    data-cursor="open"
                    className="group grid w-full cursor-pointer grid-cols-1 items-end gap-6 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3] lg:grid-cols-12 lg:gap-10"
                  >
                    <div className="lg:col-span-8">
                      <ProjectPlate
                        project={project}
                        idx={idx}
                        size="showcase"
                        prefersReduced={prefersReduced}
                      />
                    </div>

                    <div className="flex flex-col justify-end lg:col-span-4 lg:pb-1">
                      <span className="font-sans text-[13px] text-[#6E6E73]">
                        {project.platform} &middot; {project.year}
                      </span>
                      <h2 className="mt-2.5 font-sans text-[clamp(1.9rem,3.4vw,3.1rem)] font-medium leading-[1.04] tracking-[-0.035em] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3]">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-[15px] text-[#6E6E73]">
                        {project.role}
                      </p>
                      <p className="mt-3 max-w-[38ch] text-[14px] leading-[1.6] text-[#86868B]">
                        {project.synopsis}
                      </p>
                      <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#D2D2D7] pt-3.5">
                        <span className="font-sans text-[12px] text-[#86868B]">
                          {project.workCategory}
                        </span>
                        <span className="shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1D1D1F] transition-transform duration-200 group-hover:translate-x-0.5">
                          View case &rarr;
                        </span>
                      </div>
                    </div>
                  </TransitionLink>
                  </SectionReveal>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Bridge to Process Band (#F5F5F7) */}
        <section className="w-full border-y border-[#D2D2D7] bg-[#F5F5F7]">
          <SectionReveal>
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 py-20 max-md:py-14 sm:px-10 lg:flex-row lg:items-end lg:px-14">
            <div className="max-w-xl">
              <h2 className="font-sans text-[clamp(1.85rem,3.4vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1D1D1F]">
                Want to see how every build runs?
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#6E6E73]">
                Explore our four-stage process, deliverables, and common client
                questions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TransitionLink
                href="/process"
                data-cursor="link"
                className="inline-flex h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
              >
                <span>Explore our process</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </TransitionLink>
              <button
                type="button"
                data-cursor="link"
                onClick={() => setInquiryOpen(true)}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F]"
              >
                Book a call
              </button>
            </div>
          </div>
          </SectionReveal>
        </section>
      </main>

      <Footer />

      <InquiryDrawer open={inquiryOpen} onClose={() => setInquiryOpen(false)} />

      <MagneticCursor />
    </div>
  );
}

export default function WorkPageClient() {
  return (
    <SmoothScroll>
      <WorkPageContent />
    </SmoothScroll>
  );
}
