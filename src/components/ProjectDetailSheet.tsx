"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/PageTransition";
import type { Project } from "@/data/projects";

interface ProjectDetailSheetProps {
  project: Project | null;
  originRect: DOMRect | null;
  onClose: () => void;
  onNext: () => void;
  onInquire: () => void;
  prefersReduced: boolean;
}

const INK_BLOBS = [
  { cx: 300, cy: 400, targetR: 480, delay: 0 },
  { cx: 145, cy: 190, targetR: 380, delay: 80 },
  { cx: 465, cy: 230, targetR: 390, delay: 130 },
  { cx: 140, cy: 610, targetR: 400, delay: 100 },
  { cx: 470, cy: 630, targetR: 390, delay: 160 },
  { cx: 300, cy: 100, targetR: 340, delay: 60 },
  { cx: 310, cy: 720, targetR: 350, delay: 190 },
] as const;

function computeInsetClip(rect: DOMRect | null): string {
  if (!rect || typeof window === "undefined") {
    return "inset(18% 36% 18% 36% round 2px)";
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = Math.max(0, rect.top);
  const left = Math.max(0, rect.left);
  const right = Math.max(0, vw - rect.right);
  const bottom = Math.max(0, vh - rect.bottom);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 2px)`;
}

export default function ProjectDetailSheet({
  project,
  originRect,
  onClose,
  onNext,
  onInquire,
  prefersReduced,
}: ProjectDetailSheetProps) {
  const pathname = usePathname();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const autoScrollRafRef = useRef(0);
  const isHoveringPreviewRef = useRef(false);
  const userTookControlRef = useRef(false);
  const circleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const maskLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closingRef = useRef(false);
  const sheetAnimRef = useRef<Animation | null>(null);
  const blobRafRef = useRef(0);

  const stopPreviewAutoScroll = useCallback(() => {
    if (autoScrollRafRef.current) {
      window.cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = 0;
    }
  }, []);

  const beginPreviewAutoScroll = useCallback(() => {
    if (prefersReduced || userTookControlRef.current) return;
    if (autoScrollRafRef.current) return;
    const el = previewScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 4) return;

    let lastTime = 0;
    const speedPxPerSec = 180;

    const step = (now: number) => {
      if (!isHoveringPreviewRef.current || userTookControlRef.current) {
        autoScrollRafRef.current = 0;
        return;
      }
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const target = previewScrollRef.current;
      if (!target) {
        autoScrollRafRef.current = 0;
        return;
      }
      const limit = target.scrollHeight - target.clientHeight;
      if (target.scrollTop >= limit - 0.5) {
        target.scrollTop = limit;
        autoScrollRafRef.current = 0;
        return;
      }
      target.scrollTop = Math.min(limit, target.scrollTop + speedPxPerSec * dt);
      autoScrollRafRef.current = window.requestAnimationFrame(step);
    };

    autoScrollRafRef.current = window.requestAnimationFrame(step);
  }, [prefersReduced]);

  const handlePreviewEnter = useCallback(
    (pointerType: string) => {
      if (pointerType !== "mouse") return;
      isHoveringPreviewRef.current = true;
      userTookControlRef.current = false;
      beginPreviewAutoScroll();
    },
    [beginPreviewAutoScroll]
  );

  const handlePreviewMove = useCallback(
    (pointerType: string) => {
      if (pointerType !== "mouse") return;
      if (!isHoveringPreviewRef.current) {
        isHoveringPreviewRef.current = true;
      }
      if (!userTookControlRef.current && !autoScrollRafRef.current) {
        beginPreviewAutoScroll();
      }
    },
    [beginPreviewAutoScroll]
  );

  const handlePreviewLeave = useCallback(() => {
    isHoveringPreviewRef.current = false;
    stopPreviewAutoScroll();
    if (!userTookControlRef.current && previewScrollRef.current) {
      previewScrollRef.current.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
    userTookControlRef.current = false;
  }, [prefersReduced, stopPreviewAutoScroll]);

  const handleUserScrollControl = useCallback(() => {
    userTookControlRef.current = true;
    stopPreviewAutoScroll();
  }, [stopPreviewAutoScroll]);

  useEffect(() => {
    isHoveringPreviewRef.current = false;
    userTookControlRef.current = false;
    stopPreviewAutoScroll();
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTop = 0;
    }
    return () => {
      isHoveringPreviewRef.current = false;
      stopPreviewAutoScroll();
    };
  }, [project?.id, stopPreviewAutoScroll]);

  const runClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const sheet = sheetRef.current;

    if (!sheet || prefersReduced || typeof sheet.animate !== "function") {
      closingRef.current = false;
      onClose();
      return;
    }

    sheetAnimRef.current?.cancel();
    const targetClip = computeInsetClip(originRect);
    const anim = sheet.animate(
      [
        { clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { clipPath: targetClip },
      ],
      {
        duration: 550,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      }
    );
    sheetAnimRef.current = anim;
    anim.onfinish = () => {
      closingRef.current = false;
      onClose();
    };
  }, [onClose, originRect, prefersReduced]);

  useEffect(() => {
    if (!project) return;
    closingRef.current = false;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        runClose();
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, runClose]);

  useEffect(() => {
    if (!project) return;
    const sheet = sheetRef.current;
    if (!sheet) return;

    const lineAnims: Animation[] = [];

    if (prefersReduced) {
      sheet.style.clipPath = "";
      maskLineRefs.current.forEach((el) => {
        if (el) el.style.transform = "";
      });
      circleRefs.current.forEach((c, idx) => {
        if (c) c.setAttribute("r", String(INK_BLOBS[idx].targetR));
      });
      return;
    }

    const startClip = computeInsetClip(originRect);
    sheetAnimRef.current?.cancel();
    if (typeof sheet.animate === "function") {
      const openAnim = sheet.animate(
        [
          { clipPath: startClip },
          { clipPath: "inset(0px 0px 0px 0px round 0px)" },
        ],
        {
          duration: 550,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        }
      );
      openAnim.onfinish = () => {
        sheet.style.clipPath = "";
      };
      sheetAnimRef.current = openAnim;
    }

    maskLineRefs.current.forEach((el, idx) => {
      if (!el || typeof el.animate !== "function") return;
      el.style.transform = "";
      lineAnims.push(
        el.animate(
          [
            { transform: "translateY(110%)" },
            { transform: "translateY(0%)" },
          ],
          {
            duration: 550,
            delay: 140 + idx * 45,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          }
        )
      );
    });

    circleRefs.current.forEach((c) => {
      if (c) c.setAttribute("r", "0");
    });

    const startTime = performance.now() + 200;
    const duration = 750;
    const easeInk = (t: number) => 1 - Math.pow(1 - t, 3);

    const stepBlobs = (now: number) => {
      let allDone = true;
      INK_BLOBS.forEach((blob, idx) => {
        const el = circleRefs.current[idx];
        if (!el) return;
        const elapsed = now - (startTime + blob.delay);
        if (elapsed <= 0) {
          el.setAttribute("r", "0");
          allDone = false;
          return;
        }
        const p = Math.min(1, elapsed / duration);
        if (p < 1) allDone = false;
        el.setAttribute("r", (easeInk(p) * blob.targetR).toFixed(1));
      });
      if (!allDone) {
        blobRafRef.current = window.requestAnimationFrame(stepBlobs);
      }
    };
    blobRafRef.current = window.requestAnimationFrame(stepBlobs);

    return () => {
      window.cancelAnimationFrame(blobRafRef.current);
      sheetAnimRef.current?.cancel();
      sheet.style.clipPath = "";
      lineAnims.forEach((a) => a.cancel());
      maskLineRefs.current.forEach((el) => {
        if (el) el.style.transform = "";
      });
    };
  }, [project, originRect, prefersReduced]);

  if (!project) return null;

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-sheet-title"
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#FFFFFF] text-[#1D1D1F] md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] md:overflow-hidden"
    >
      <button
        type="button"
        data-cursor="link"
        onClick={runClose}
        aria-label="Close project detail"
        className="fixed right-4 top-4 z-30 inline-flex h-[34px] cursor-pointer items-center justify-center rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-4 font-sans text-[12px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] md:right-8 md:top-7"
      >
        Close
      </button>

      {/* Right on Desktop / Top on Mobile: Full-Width Scrollable Preview or SVG Ink-Bleed Poster */}
      {project.fullImage || project.image ? (
        <div className="relative order-1 flex h-[48svh] min-h-0 w-full shrink-0 items-center justify-center border-b border-[#D2D2D7] bg-[#F5F5F7] px-5 pb-6 pt-16 md:order-2 md:h-full md:border-b-0 md:border-l md:px-8 md:pb-8 md:pt-[76px] lg:px-10">
          <div className="flex h-full min-h-0 w-full max-w-[740px] flex-col overflow-hidden rounded-[6px] border border-[#D2D2D7] bg-[#FFFFFF] shadow-[0_24px_60px_rgba(0,0,0,0.08)]">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#D2D2D7] bg-[#FFFFFF] px-3.5 font-sans text-[12px] text-[#6E6E73]">
              <span>
                <span className="font-mono text-[#1D1D1F]">{project.index}</span>{" "}
                / {project.shortPlatform}
              </span>
              <span>
                {project.fullImage ? "Hover or scroll preview" : "Preview"}
              </span>
            </div>

            <div
              ref={previewScrollRef}
              data-lenis-prevent
              onPointerEnter={(e) => handlePreviewEnter(e.pointerType)}
              onPointerMove={(e) => handlePreviewMove(e.pointerType)}
              onPointerLeave={handlePreviewLeave}
              onWheel={handleUserScrollControl}
              onTouchStart={handleUserScrollControl}
              onPointerDown={handleUserScrollControl}
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#FFFFFF]"
            >
              {project.fullImage && project.image && (
                <img
                  src={project.image}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute inset-x-0 top-0 block h-auto w-full"
                />
              )}
              <img
                src={project.fullImage ?? project.image}
                alt={`${project.title} full page preview`}
                draggable={false}
                onLoad={() => {
                  if (isHoveringPreviewRef.current) {
                    beginPreviewAutoScroll();
                  }
                }}
                className="relative block h-auto w-full"
              />
            </div>
          </div>
        </div>
      ) : (
      <div className="relative order-1 flex h-[44svh] w-full shrink-0 items-center justify-center border-b border-[#D2D2D7] bg-[#F5F5F7] p-5 md:order-2 md:h-full md:border-b-0 md:border-l md:p-10 lg:p-14">
        <div className="relative aspect-[3/4] h-full max-h-[760px] w-auto">
          <svg
            key={project.id}
            viewBox="0 0 600 800"
            className="h-full w-full"
            role="img"
            aria-label={`${project.title} archival poster`}
          >
            <defs>
              <filter
                id="inkf"
                x="-35%"
                y="-35%"
                width="170%"
                height="170%"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.012"
                  numOctaves="3"
                  seed="7"
                  result="noise"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="115"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
              <mask
                id="inkm"
                maskUnits="userSpaceOnUse"
                x="-120"
                y="-120"
                width="840"
                height="1040"
              >
                <g filter="url(#inkf)">
                  {INK_BLOBS.map((blob, idx) => (
                    <circle
                      key={idx}
                      ref={(el) => {
                        circleRefs.current[idx] = el;
                      }}
                      cx={blob.cx}
                      cy={blob.cy}
                      r="0"
                      fill="#FFFFFF"
                    />
                  ))}
                </g>
              </mask>
            </defs>

            <rect
              x="0"
              y="0"
              width="600"
              height="800"
              fill="#FFFFFF"
              stroke="#D2D2D7"
              strokeWidth="2"
            />

            <g mask="url(#inkm)">
              {project.image ? (
                <image
                  href={project.image}
                  x="0"
                  y="0"
                  width="600"
                  height="800"
                  preserveAspectRatio="xMidYMid slice"
                />
              ) : (
                <g>
                  <rect
                    x="0"
                    y="0"
                    width="600"
                    height="800"
                    fill={project.cardBg}
                  />
                  <rect
                    x="28"
                    y="28"
                    width="544"
                    height="744"
                    fill="none"
                    stroke={project.cardBorder}
                    strokeWidth="1.5"
                  />
                  <line
                    x1="28"
                    y1="104"
                    x2="572"
                    y2="104"
                    stroke={project.cardBorder}
                    strokeWidth="1.2"
                  />
                  <line
                    x1="28"
                    y1="696"
                    x2="572"
                    y2="696"
                    stroke={project.cardBorder}
                    strokeWidth="1.2"
                  />

                  <text
                    x="52"
                    y="72"
                    fill={project.cardInk}
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontSize="14"
                    letterSpacing="2.4"
                  >
                    CASE {project.index}
                  </text>
                  <text
                    x="548"
                    y="72"
                    textAnchor="end"
                    fill={project.cardMuted}
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontSize="14"
                    letterSpacing="2.4"
                  >
                    {project.year}
                  </text>

                  <rect
                    x="110"
                    y="210"
                    width="380"
                    height="380"
                    fill="none"
                    stroke={project.cardBorder}
                    strokeWidth="1.2"
                  />
                  <line
                    x1="300"
                    y1="210"
                    x2="300"
                    y2="590"
                    stroke={project.cardBorder}
                    strokeWidth="1"
                  />
                  <line
                    x1="110"
                    y1="400"
                    x2="490"
                    y2="400"
                    stroke={project.cardBorder}
                    strokeWidth="1"
                  />

                  <text
                    x="300"
                    y="418"
                    textAnchor="middle"
                    fill={project.cardInk}
                    fontFamily="var(--font-instrument-serif), Georgia, serif"
                    fontSize="74"
                    letterSpacing="-1.5"
                  >
                    {project.shortMark}
                  </text>

                  <text
                    x="52"
                    y="742"
                    fill={project.cardInk}
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontSize="12"
                    letterSpacing="2"
                  >
                    {project.platform.toUpperCase()}
                  </text>
                  <text
                    x="548"
                    y="742"
                    textAnchor="end"
                    fill={project.cardMuted}
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontSize="12"
                    letterSpacing="2"
                  >
                    SERIF &amp; RULE
                  </text>
                </g>
              )}
            </g>
          </svg>
        </div>
      </div>
      )}

      {/* Left on Desktop / Bottom on Mobile */}
      <div className="order-2 flex flex-1 flex-col justify-between px-5 py-8 sm:px-8 md:order-1 md:h-full md:overflow-y-auto md:px-12 md:py-10 lg:px-16 lg:py-14">
        <div className="hidden items-center gap-2 font-sans text-[12px] text-[#6E6E73] md:flex">
          <span className="font-medium text-[#1D1D1F]">SERIF &amp; RULE</span>
          <span aria-hidden="true">/</span>
          <span>
            Case <span className="font-mono">{project.index}</span> of 06
          </span>
        </div>

        <div className="my-auto py-4 md:py-10">
          <div className="overflow-hidden pb-1">
            <div
              ref={(el) => {
                maskLineRefs.current[0] = el;
              }}
              className="font-sans text-[13px] text-[#6E6E73]"
            >
              <span className="font-mono text-[#0071E3]">{project.index}</span>
              <span aria-hidden="true" className="mx-2 text-[#D2D2D7]">
                /
              </span>
              {project.workCategory}
            </div>
          </div>

          <div className="mt-4 overflow-hidden pb-2">
            <div
              ref={(el) => {
                maskLineRefs.current[1] = el;
              }}
            >
              <h2
                id="detail-sheet-title"
                className="font-serif text-[clamp(42px,5.4vw,82px)] font-normal leading-[0.98] tracking-[-0.025em] text-[#1D1D1F]"
              >
                {project.title}
              </h2>
            </div>
          </div>

          <div className="mt-6 overflow-hidden">
            <div
              ref={(el) => {
                maskLineRefs.current[2] = el;
              }}
              className="grid grid-cols-1 gap-px border border-[#D2D2D7] bg-[#D2D2D7] sm:grid-cols-3"
            >
              <div className="bg-[#F5F5F7] p-3.5">
                <span className="block font-sans text-[12px] font-medium text-[#86868B]">
                  Year
                </span>
                <span className="mt-1 block font-mono text-[13px] tabular-nums text-[#1D1D1F]">
                  {project.year}
                </span>
              </div>
              <div className="bg-[#F5F5F7] p-3.5">
                <span className="block font-sans text-[12px] font-medium text-[#86868B]">
                  Platform
                </span>
                <span className="mt-1 block font-sans text-[13px] text-[#1D1D1F]">
                  {project.platform}
                </span>
              </div>
              <div className="bg-[#F5F5F7] p-3.5">
                <span className="block font-sans text-[12px] font-medium text-[#86868B]">
                  Role
                </span>
                <span className="mt-1 block font-sans text-[13px] text-[#1D1D1F]">
                  {project.role}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-7 overflow-hidden">
            <div
              ref={(el) => {
                maskLineRefs.current[3] = el;
              }}
            >
              <p className="max-w-[52ch] font-sans text-[15px] leading-[1.65] tracking-[-0.015em] text-[#6E6E73] sm:text-[15.5px]">
                {project.synopsis}
              </p>
            </div>
          </div>

          <div className="mt-7 overflow-hidden">
            <div
              ref={(el) => {
                maskLineRefs.current[4] = el;
              }}
            >
              <span className="mb-2.5 block font-sans text-[12px] font-medium text-[#86868B]">
                Deliverables
              </span>
              <ul className="divide-y divide-[#D2D2D7] border-y border-[#D2D2D7]">
                {project.deliverables.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 py-2.5 font-sans text-[13.5px] text-[#1D1D1F]"
                  >
                    <span className="font-mono text-[12px] text-[#86868B]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 overflow-hidden pb-1">
            <div
              ref={(el) => {
                maskLineRefs.current[5] = el;
              }}
              className="flex flex-wrap items-center gap-3"
            >
              <TransitionLink
                href={`/work/${project.slug}`}
                onClick={onClose}
                data-cursor="link"
                className="inline-flex h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
              >
                <span>Read full case study</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </TransitionLink>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  className="inline-flex h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-[#D2D2D7] bg-transparent px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#000000] hover:bg-[#F5F5F7]"
                >
                  <span>Visit Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              )}

              <button
                type="button"
                data-cursor="link"
                onClick={onNext}
                className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-[#D2D2D7] bg-transparent px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#000000] hover:bg-[#F5F5F7]"
              >
                Next Project
              </button>

              <button
                type="button"
                data-cursor="link"
                onClick={onInquire}
                className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-[#D2D2D7] bg-transparent px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#6E6E73] transition-colors duration-200 hover:border-[#000000] hover:text-[#000000]"
              >
                Inquire
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D2D2D7] pt-4 font-sans text-[12px] text-[#6E6E73]">
          <span>Serif &amp; Rule</span>
          {pathname === "/work" ? (
            <TransitionLink
              href="/process"
              onClick={onClose}
              data-cursor="link"
              className="border-b border-[#D2D2D7] pb-0.5 text-[#1D1D1F] transition-colors duration-200 hover:border-[#0071E3] hover:text-[#0071E3]"
            >
              Explore our process &rarr;
            </TransitionLink>
          ) : (
            <TransitionLink
              href="/work"
              onClick={onClose}
              data-cursor="link"
              className="border-b border-[#D2D2D7] pb-0.5 text-[#1D1D1F] transition-colors duration-200 hover:border-[#0071E3] hover:text-[#0071E3]"
            >
              View all work &rarr;
            </TransitionLink>
          )}
        </div>
      </div>
    </div>
  );
}
