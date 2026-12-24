"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import {
  PROJECTS,
  WORK_CATEGORIES,
  type Project,
  type WorkFilter,
} from "@/data/projects";
import Navbar, { type NavSection } from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProjectDetailSheet from "@/components/ProjectDetailSheet";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;

interface ProcessStage {
  index: string;
  timeline: string;
  title: string;
  description: string;
  outputs: string;
}

const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    index: "01",
    timeline: "WEEK 01",
    title: "Audit & Direction",
    description:
      "We review your current storefront, product catalog, or technical brief, map conversion leaks, and lock the visual direction and design tokens before writing production code.",
    outputs: "SCOPE DOC  /  SITE ARCHITECTURE  /  DESIGN TOKENS",
  },
  {
    index: "02",
    timeline: "WEEKS 01-02",
    title: "Identity & Interface",
    description:
      "Typography hierarchy, page layouts, and responsive states are designed for mobile, tablet, and desktop together. Product photography framing and brand guidelines are aligned in the same pass.",
    outputs: "RESPONSIVE UI  /  TYPOGRAPHY SYSTEM  /  ART DIRECTION",
  },
  {
    index: "03",
    timeline: "WEEKS 02-04",
    title: "Engineering & Build",
    description:
      "We build directly in production code: custom Shopify OS 2.0 Liquid sections and metafields, or Next.js and Tailwind web applications tuned for fast loads and clean motion.",
    outputs:
      "SHOPIFY LIQUID OR NEXT.JS  /  CUSTOM INTERACTIONS  /  CMS & METAFIELDS",
  },
  {
    index: "04",
    timeline: "WEEK 04+",
    title: "QA, Launch & Handover",
    description:
      "Every build is tested on real phones and desktop viewports for layout stability, touch behavior, and speed. We deploy to your domain, hand over clean source repositories, and stay on for post-launch fixes.",
    outputs: "DEVICE QA  /  PRODUCTION DEPLOY  /  REPO & GUIDE HANDOVER",
  },
];

function WorkPageContent() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [activeFilter, setActiveFilter] = useState<WorkFilter>("All");
  const [detailState, setDetailState] = useState<{
    project: Project | null;
    originRect: DOMRect | null;
  }>({ project: null, originRect: null });
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (detailState.project || inquiryOpen) {
      stop();
    } else {
      start();
    }
    return () => {
      start();
    };
  }, [detailState.project, inquiryOpen, stop, start]);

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

  const handleSelectProject = useCallback(
    (project: Project, originRect: DOMRect) => {
      setDetailState({ project, originRect });
    },
    []
  );

  const handleCloseDetail = useCallback(() => {
    setDetailState({ project: null, originRect: null });
  }, []);

  const handleNextProject = useCallback(() => {
    setDetailState((prev) => {
      if (!prev.project) return prev;
      const idx = PROJECTS.findIndex((p) => p.id === prev.project?.id);
      const next = PROJECTS[(idx + 1) % PROJECTS.length];
      return { project: next, originRect: prev.originRect };
    });
  }, []);

  const handleInquireFromDetail = useCallback(() => {
    setDetailState({ project: null, originRect: null });
    setInquiryOpen(true);
  }, []);

  return (
    <div id="top" className="min-h-screen w-full bg-[#FFFFFF] text-[#1D1D1F]">
      <Navbar
        onNavigate={handleNavigate}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      <main>
        {/* Editorial Page Header & Category Filter */}
        <section className="mx-auto max-w-[1320px] px-6 pb-10 pt-[124px] max-md:pb-8 max-md:pt-[104px] sm:px-10 lg:px-14">
          <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
            SELECTED WORK &amp; PROCESS&nbsp;&nbsp;/&nbsp;&nbsp;
            {String(PROJECTS.length).padStart(2, "0")} BUILDS&nbsp;&nbsp;/&nbsp;&nbsp;EST.
            2026
          </span>

          <h1 className="mt-4 font-sans text-[clamp(2.4rem,5.4vw,4.6rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-[#1D1D1F]">
            Selected work &amp;{" "}
            <span className="font-serif font-normal italic">how we build.</span>
          </h1>

          <p className="mt-5 max-w-[56ch] text-[15.5px] leading-[1.6] text-[#6E6E73]">
            Six real builds across Shopify storefronts, B2B web apps, and brand
            systems, followed by the exact four-stage process behind every
            release.
          </p>

          {/* Hairline Filter Strip */}
          <div className="mt-10 flex items-center justify-between gap-4 overflow-x-auto border-y border-[#D2D2D7]">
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
                    className={`-mb-px inline-flex cursor-pointer items-baseline gap-1.5 whitespace-nowrap border-b-2 py-3.5 text-[13px] font-medium transition-colors duration-200 ${
                      active
                        ? "border-[#1D1D1F] text-[#1D1D1F]"
                        : "border-transparent text-[#6E6E73] hover:text-[#1D1D1F]"
                    }`}
                  >
                    <span>{category}</span>
                    <span className="font-mono text-[10px] tracking-[0.08em] text-[#86868B]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-cursor="link"
              onClick={() => scrollTo("#process", -68)}
              className="hidden shrink-0 cursor-pointer whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#6E6E73] transition-colors duration-200 hover:text-[#0071E3] sm:flex"
            >
              Jump to Process &darr;
            </button>
          </div>
        </section>

        {/* 2-Column Editorial Archive Grid */}
        <section
          aria-label="Project archive"
          className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-14"
        >
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 py-12 max-md:py-8 md:grid-cols-2">
            {filteredProjects.map((project, idx) => {
              const isItalicMark = idx % 2 === 1;
              return (
                <motion.article
                  key={`${activeFilter}-${project.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: prefersReduced ? 0 : idx * 0.04,
                    ease: EASE_OUT_APPLE,
                  }}
                >
                  <button
                    type="button"
                    data-cursor="open"
                    onClick={(e) =>
                      handleSelectProject(
                        project,
                        e.currentTarget.getBoundingClientRect()
                      )
                    }
                    className="group block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3]"
                  >
                    {/* Visual Plate */}
                    <div
                      className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[#D2D2D7] transition-colors duration-300 group-hover:border-[#1D1D1F]"
                      style={{
                        backgroundColor: project.isDark ? "#1D1D1F" : "#F5F5F7",
                        color: project.isDark ? "#FFFFFF" : "#1D1D1F",
                      }}
                    >
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={project.title}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="relative h-full w-full p-3 sm:p-4">
                          <div
                            className="flex h-full w-full flex-col justify-between border p-3 sm:p-4"
                            style={{
                              borderColor: project.isDark
                                ? "#3A3A3C"
                                : "#D2D2D7",
                            }}
                          >
                            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                              <span className="font-medium">
                                {project.index}
                              </span>
                              <span
                                style={{
                                  color: project.isDark ? "#86868B" : "#6E6E73",
                                }}
                              >
                                {project.shortPlatform}
                              </span>
                            </div>

                            <div className="flex flex-1 flex-col items-center justify-center px-2 text-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
                              <span
                                className="mb-3 block h-px w-8"
                                style={{
                                  backgroundColor: project.isDark
                                    ? "#3A3A3C"
                                    : "#D2D2D7",
                                }}
                              />
                              <span
                                className={`font-serif text-[clamp(2rem,3.4vw,3.1rem)] font-normal leading-[0.98] tracking-[-0.02em] ${
                                  isItalicMark ? "italic" : ""
                                }`}
                              >
                                {project.shortMark}
                              </span>
                              <span
                                className="mt-3 block h-px w-8"
                                style={{
                                  backgroundColor: project.isDark
                                    ? "#3A3A3C"
                                    : "#D2D2D7",
                                }}
                              />
                            </div>

                            <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em]">
                              <span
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
                                CASE RECORD
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Metadata Below Plate */}
                    <div className="pt-4">
                      <div className="flex items-baseline justify-between gap-4">
                        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3]">
                          {project.title}
                        </h2>
                        <span className="shrink-0 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#86868B]">
                          {project.platform.toUpperCase()}&nbsp;&nbsp;&middot;&nbsp;&nbsp;
                          {project.year}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-[14.5px] leading-[1.55] text-[#6E6E73]">
                        {project.synopsis}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-4 border-t border-[#D2D2D7] pt-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#86868B]">
                          {project.shortDeliverables}
                        </span>
                        <span className="shrink-0 whitespace-nowrap text-[12.5px] font-medium text-[#1D1D1F] transition-transform duration-200 group-hover:translate-x-0.5">
                          View details &rarr;
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* 4-Stage Process of Work Section */}
        <section
          id="process"
          className="w-full border-y border-[#D2D2D7] bg-[#F5F5F7] py-20 max-md:py-14"
        >
          <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-14">
            <div className="grid grid-cols-1 gap-6 border-b border-[#D2D2D7] pb-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
                  PROCESS&nbsp;&nbsp;/&nbsp;&nbsp;FOUR STAGES
                </span>
                <h2 className="mt-3 font-sans text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1D1D1F]">
                  From brief to{" "}
                  <span className="font-serif font-normal italic">
                    live production.
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-5 lg:self-end">
                <p className="text-[15px] leading-[1.6] text-[#6E6E73]">
                  Every engagement runs on clear checkpoints. No endless
                  discovery decks, no surprise handoffs, and no template
                  shortcuts.
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#D2D2D7]">
              {PROCESS_STAGES.map((stage) => (
                <div
                  key={stage.index}
                  className="grid grid-cols-1 items-start gap-4 py-8 max-md:py-6 lg:grid-cols-12 lg:gap-8"
                >
                  <div className="lg:col-span-2">
                    <span className="block font-serif text-[32px] leading-none text-[#1D1D1F]">
                      {stage.index}
                    </span>
                    <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]">
                      {stage.timeline}
                    </span>
                  </div>

                  <div className="lg:col-span-3">
                    <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                      {stage.title}
                    </h3>
                  </div>

                  <div className="lg:col-span-4">
                    <p className="text-[14.5px] leading-[1.6] text-[#6E6E73]">
                      {stage.description}
                    </p>
                  </div>

                  <div className="lg:col-span-3">
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#86868B]">
                      DELIVERABLES
                    </span>
                    <p className="mt-1.5 font-mono text-[10.5px] uppercase leading-[1.7] tracking-[0.06em] text-[#1D1D1F]">
                      {stage.outputs}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pre-Footer Conversion Band */}
        <section className="w-full bg-[#FFFFFF] px-6 py-20 text-center max-md:py-14">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-sans text-[clamp(1.85rem,3.6vw,3rem)] font-semibold tracking-[-0.03em] text-[#1D1D1F]">
              Ready to start a build?
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#6E6E73]">
              Tell us what you are launching or rebuilding and we will reply
              within 24 hours.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                data-cursor="link"
                onClick={() => setInquiryOpen(true)}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
              >
                <span>Book a call</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </button>
              <Link
                href="/"
                data-cursor="link"
                className="inline-flex h-[46px] items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F]"
              >
                Back to studio overview
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <ProjectDetailSheet
        project={detailState.project}
        originRect={detailState.originRect}
        onClose={handleCloseDetail}
        onNext={handleNextProject}
        onInquire={handleInquireFromDetail}
        prefersReduced={prefersReduced}
      />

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
