"use client";

import { useCallback, useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { ArchiveVolume } from "@/data/archive";

interface ArchiveDetailProps {
  volume: ArchiveVolume | null;
  originRect: DOMRect | null;
  onClose: () => void;
  onNext: () => void;
  prefersReduced: boolean;
}

const INK_BLOBS = [
  { cx: 237, cy: 450, targetR: 430, delay: 0 },
  { cx: 120, cy: 210, targetR: 350, delay: 90 },
  { cx: 360, cy: 250, targetR: 360, delay: 140 },
  { cx: 110, cy: 670, targetR: 370, delay: 110 },
  { cx: 365, cy: 690, targetR: 360, delay: 170 },
  { cx: 235, cy: 110, targetR: 310, delay: 60 },
  { cx: 245, cy: 800, targetR: 320, delay: 200 },
] as const;

function computeInsetClip(rect: DOMRect | null): string {
  if (!rect || typeof window === "undefined") {
    return "inset(18% 36% 18% 36%)";
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = Math.max(0, rect.top);
  const left = Math.max(0, rect.left);
  const right = Math.max(0, vw - rect.right);
  const bottom = Math.max(0, vh - rect.bottom);
  return `inset(${top}px ${right}px ${bottom}px ${left}px)`;
}

function wrapSvgLines(text: string, maxChars: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export default function ArchiveDetail({
  volume,
  originRect,
  onClose,
  onNext,
  prefersReduced,
}: ArchiveDetailProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const circleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const maskLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closingRef = useRef(false);
  const blobRafRef = useRef(0);
  const sheetAnimRef = useRef<Animation | null>(null);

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
        { clipPath: "inset(0px 0px 0px 0px)", transform: "rotate(0deg)" },
        { clipPath: targetClip, transform: "rotate(-4.5deg)" },
      ],
      {
        duration: 620,
        easing: "cubic-bezier(.76,0,.18,1)",
        fill: "forwards",
      }
    );
    sheetAnimRef.current = anim;
    anim.onfinish = () => {
      closingRef.current = false;
      onClose();
    };
  }, [onClose, originRect, prefersReduced]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!volume) return;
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
  }, [volume, runClose]);

  // Sheet clip-path open, masked copy reveals & SVG ink-bleed blob expansion
  useEffect(() => {
    if (!volume) return;
    const sheet = sheetRef.current;
    if (!sheet) return;

    const lineAnims: Animation[] = [];

    if (prefersReduced) {
      sheet.style.clipPath = "inset(0px 0px 0px 0px)";
      sheet.style.transform = "rotate(0deg)";
      maskLineRefs.current.forEach((el) => {
        if (el) el.style.transform = "translateY(0%)";
      });
      circleRefs.current.forEach((c, i) => {
        if (c) c.setAttribute("r", String(INK_BLOBS[i].targetR));
      });
      return;
    }

    // 1. Expand sheet from the active cover's bounding rect
    const startClip = computeInsetClip(originRect);
    sheetAnimRef.current?.cancel();
    if (typeof sheet.animate === "function") {
      sheetAnimRef.current = sheet.animate(
        [
          { clipPath: startClip, transform: "rotate(-4.5deg)" },
          { clipPath: "inset(0px 0px 0px 0px)", transform: "rotate(0deg)" },
        ],
        {
          duration: 1050,
          easing: "cubic-bezier(.76,0,.18,1)",
          fill: "forwards",
        }
      );
    }

    // 2. Masked line-by-line vertical slide reveal
    maskLineRefs.current.forEach((el, index) => {
      if (!el || typeof el.animate !== "function") return;
      el.style.transform = "translateY(110%)";
      const anim = el.animate(
        [
          { transform: "translateY(110%)" },
          { transform: "translateY(0%)" },
        ],
        {
          duration: 720,
          delay: 520 + index * 75,
          easing: "cubic-bezier(.2,.8,.2,1)",
          fill: "forwards",
        }
      );
      lineAnims.push(anim);
    });

    // 3. SVG Ink-Bleed Blob Mask expansion
    circleRefs.current.forEach((c) => {
      if (c) c.setAttribute("r", "0");
    });

    const startTime = performance.now() + 400;
    const duration = 950;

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
        el.setAttribute("r", String((easeInk(p) * blob.targetR).toFixed(1)));
      });

      if (!allDone) {
        blobRafRef.current = window.requestAnimationFrame(stepBlobs);
      }
    };

    blobRafRef.current = window.requestAnimationFrame(stepBlobs);

    return () => {
      window.cancelAnimationFrame(blobRafRef.current);
      sheetAnimRef.current?.cancel();
      lineAnims.forEach((a) => a.cancel());
    };
  }, [volume, originRect, prefersReduced]);

  if (!volume) return null;

  const titleLines = wrapSvgLines(volume.title.toUpperCase(), 12);

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-detail-title"
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-[#F4F2ED] text-[#141414] md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] md:overflow-hidden"
    >
      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={runClose}
        data-cursor="btn"
        aria-label="Close project detail"
        className="box lbl fixed right-4 top-4 z-30 cursor-pointer bg-[#F4F2ED] text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#F4F2ED] md:right-8 md:top-7"
      >
        CLOSE
      </button>

      {/* Right Column on Desktop / Top on Mobile: SVG Ink-Bleed Poster */}
      <div className="relative order-1 flex h-[46svh] w-full shrink-0 items-center justify-center border-b border-[rgba(20,20,20,0.9)] bg-[#EDEBE6] p-5 md:order-2 md:h-full md:border-b-0 md:border-l md:p-10 lg:p-14">
        <div className="relative h-full max-h-[820px] w-auto aspect-[474/900]">
          <svg
            key={volume.id}
            viewBox="0 0 474 900"
            className="h-full w-full"
            aria-label={`${volume.title} archival poster`}
            role="img"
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
                  baseFrequency="0.015"
                  numOctaves="3"
                  seed="7"
                  result="noise"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="120"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>

              <mask id="inkm" maskUnits="userSpaceOnUse" x="-120" y="-120" width="714" height="1140">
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

            {/* Subtle unrevealed archival paper backing */}
            <rect
              x="0"
              y="0"
              width="474"
              height="900"
              fill="#E5E1D8"
              stroke="rgba(20,20,20,0.22)"
              strokeWidth="2"
            />

            {/* Ink-bleed masked artwork */}
            <g mask="url(#inkm)">
              {volume.coverImage ? (
                <image
                  href={volume.coverImage}
                  x="0"
                  y="0"
                  width="474"
                  height="900"
                  preserveAspectRatio="xMidYMid slice"
                />
              ) : (
                <g>
                  <rect
                    x="0"
                    y="0"
                    width="474"
                    height="900"
                    fill={volume.coverBg}
                  />
                  {/* Outer & inner crisp editorial frame */}
                  <rect
                    x="22"
                    y="22"
                    width="430"
                    height="856"
                    fill="none"
                    stroke={volume.coverAccent}
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="22"
                    y1="108"
                    x2="452"
                    y2="108"
                    stroke={volume.coverAccent}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  <line
                    x1="22"
                    y1="772"
                    x2="452"
                    y2="772"
                    stroke={volume.coverAccent}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  {/* Top metadata */}
                  <text
                    x="42"
                    y="72"
                    fill={volume.coverAccent}
                    fontFamily="var(--font-sans), sans-serif"
                    fontWeight="600"
                    fontSize="13"
                    letterSpacing="2.4"
                  >
                    VOL. {volume.vol}
                  </text>
                  <text
                    x="432"
                    y="72"
                    textAnchor="end"
                    fill={volume.coverAccent}
                    fillOpacity="0.82"
                    fontFamily="var(--font-sans), sans-serif"
                    fontWeight="600"
                    fontSize="13"
                    letterSpacing="2.4"
                  >
                    {volume.year}
                  </text>

                  {/* Center geometric frame + oversized monogram */}
                  <rect
                    x="62"
                    y="196"
                    width="350"
                    height="350"
                    fill="none"
                    stroke={volume.coverAccent}
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  <line
                    x1="237"
                    y1="196"
                    x2="237"
                    y2="546"
                    stroke={volume.coverAccent}
                    strokeOpacity="0.14"
                    strokeWidth="1"
                  />
                  <line
                    x1="62"
                    y1="371"
                    x2="412"
                    y2="371"
                    stroke={volume.coverAccent}
                    strokeOpacity="0.14"
                    strokeWidth="1"
                  />
                  <text
                    x="237"
                    y="412"
                    textAnchor="middle"
                    fill={volume.coverAccent}
                    fontFamily="var(--font-serif), Georgia, serif"
                    fontWeight="400"
                    fontSize="158"
                    letterSpacing="-4"
                  >
                    {volume.monogram}
                  </text>

                  {/* Volume Title stack */}
                  {titleLines.map((line, idx) => (
                    <text
                      key={`${line}-${idx}`}
                      x="237"
                      y={614 + idx * 40}
                      textAnchor="middle"
                      fill={volume.coverAccent}
                      fontFamily="var(--font-serif), Georgia, serif"
                      fontWeight="400"
                      fontSize="34"
                      letterSpacing="0.8"
                    >
                      {line}
                    </text>
                  ))}

                  {/* Edition Stamp */}
                  <text
                    x="42"
                    y="822"
                    fill={volume.coverAccent}
                    fillOpacity="0.78"
                    fontFamily="var(--font-sans), sans-serif"
                    fontWeight="600"
                    fontSize="11.5"
                    letterSpacing="2"
                  >
                    {volume.categoryLabel.toUpperCase()}
                  </text>
                  <text
                    x="432"
                    y="822"
                    textAnchor="end"
                    fill={volume.coverAccent}
                    fillOpacity="0.78"
                    fontFamily="var(--font-sans), sans-serif"
                    fontWeight="600"
                    fontSize="11.5"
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

      {/* Left Column on Desktop / Bottom on Mobile: Editorial Monograph Copy */}
      <div className="order-2 flex flex-1 flex-col justify-between px-5 py-8 sm:px-8 md:order-1 md:h-full md:overflow-y-auto md:px-12 md:py-10 lg:px-16 lg:py-14">
        {/* Top brand marker */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="lbl text-[#1F3FB0]">SERIF &amp; RULE</span>
          <span className="h-3 w-px bg-[rgba(20,20,20,0.3)]" aria-hidden="true" />
          <span className="lbl text-[#6D6A63]">MONOGRAPH ARCHIVE</span>
        </div>

        {/* Center copy stack with masked reveals */}
        <div className="my-auto py-4 md:py-10">
          {/* 1. Category Eyebrow */}
          <div className="overflow-hidden pb-1">
            <div
              ref={(el) => {
                maskLineRefs.current[0] = el;
              }}
              className="lbl text-[#1F3FB0]"
            >
              {volume.categoryLabel} / {volume.sub}
            </div>
          </div>

          {/* 2. Giant Newsreader Title */}
          <div className="mt-4 overflow-hidden pb-2">
            <div
              ref={(el) => {
                maskLineRefs.current[1] = el;
              }}
            >
              <h2
                id="archive-detail-title"
                className="font-serif text-[clamp(42px,5.4vw,84px)] font-normal leading-[1] tracking-[-0.025em] text-[#141414]"
              >
                {volume.title}
              </h2>
            </div>
          </div>

          {/* 3. Metadata Row */}
          <div className="mt-5 overflow-hidden border-y border-[rgba(20,20,20,0.2)] py-3">
            <div
              ref={(el) => {
                maskLineRefs.current[2] = el;
              }}
              className="lbl text-[#6D6A63]"
            >
              {volume.year} / {volume.stack} / VOL. {volume.vol}
            </div>
          </div>

          {/* 4. Synopsis */}
          <div className="mt-7 overflow-hidden">
            <div
              ref={(el) => {
                maskLineRefs.current[3] = el;
              }}
            >
              <p className="max-w-[42ch] font-serif text-[17px] font-normal leading-[1.55] text-[#141414]">
                {volume.summary}
              </p>
            </div>
          </div>

          {/* 5. Italic Role / Credits */}
          <div className="mt-5 overflow-hidden">
            <div
              ref={(el) => {
                maskLineRefs.current[4] = el;
              }}
            >
              <p className="font-serif text-[15.5px] italic leading-[1.45] text-[#6D6A63]">
                {volume.role}
              </p>
            </div>
          </div>

          {/* 6. Action Buttons */}
          <div className="mt-9 overflow-hidden pb-1">
            <div
              ref={(el) => {
                maskLineRefs.current[5] = el;
              }}
              className="flex flex-wrap items-center gap-3"
            >
              {volume.liveUrl && (
                <a
                  href={volume.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="btn"
                  className="lbl inline-flex h-[40px] items-center gap-2 rounded-none border border-[#1F3FB0] bg-transparent px-5 text-[#1F3FB0] transition-colors duration-200 hover:bg-[#1F3FB0] hover:text-white"
                >
                  <span>Visit Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              )}

              <button
                type="button"
                onClick={onNext}
                data-cursor="btn"
                className="lbl inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-none border border-[rgba(20,20,20,0.9)] bg-transparent px-5 text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#F4F2ED]"
              >
                <span>Next Project</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Index Stamp */}
        <div className="flex items-center justify-between border-t border-[rgba(20,20,20,0.2)] pt-4">
          <span className="lbl text-[#6D6A63]">
            ARCHIVE RECORD {volume.vol} OF 08
          </span>
          <span className="lbl text-[#6D6A63]">ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
}
