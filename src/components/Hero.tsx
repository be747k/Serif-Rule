"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { HERO_FRAMES, SITE_CONFIG, type HeroFrame } from "@/data/site";

const SNAP_EASE = [0.16, 1, 0.3, 1] as const;
const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

function FramePlate({
  frame,
  priority = false,
  compact = false,
}: {
  frame: HeroFrame;
  priority?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="h-full w-full rounded-none border border-[#D8D4CC] bg-[#F7F5F0] p-1.5 sm:p-2">
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-none border border-[#D8D4CC]/75 bg-[#EFECE6]">
        {frame.image ? (
          <Image
            src={frame.image}
            alt={frame.alt}
            fill
            priority={priority}
            sizes={
              compact
                ? "(max-width: 1024px) 215px, 250px"
                : "(max-width: 640px) 335px, 540px"
            }
            className="object-cover"
          />
        ) : (
          <>
            {/* Top Registration Row */}
            <div className="relative z-10 flex items-center justify-between border-b border-[#D8D4CC]/80 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55] sm:text-[11px]">
              <span>PL. {frame.index}</span>
              <span>{frame.year}</span>
            </div>

            {/* Center Editorial Title */}
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-4 text-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 border border-[#D8D4CC]/60"
              />
              <span
                className={
                  compact
                    ? "relative font-serif text-[20px] leading-[1.05] tracking-[-0.015em] text-[#111111] lg:text-[24px]"
                    : "relative font-serif text-[26px] leading-[1.02] tracking-[-0.02em] text-[#111111] sm:text-[34px] lg:text-[38px]"
                }
              >
                {frame.title}
              </span>
              {!compact && (
                <span className="relative mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55] sm:text-[11px]">
                  {frame.subtitle}
                </span>
              )}
            </div>

            {/* Bottom Metadata Strip */}
            <div className="relative z-10 flex items-center justify-between border-t border-[#D8D4CC]/80 px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#5C5A55] sm:text-[10.5px]">
              <span className="truncate">
                {compact ? frame.subtitle : "ARCHIVE / SELECTED WORK"}
              </span>
              {!compact && <span className="shrink-0 pl-3">DROP IMAGE</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function Hero() {
  const prefersReduced = useReducedMotion();
  const wordmarkChars = Array.from(SITE_CONFIG.wordmark);
  const centerFrame = HERO_FRAMES.find((f) => f.position === "center");
  const leftFrame = HERO_FRAMES.find((f) => f.position === "left");
  const rightFrame = HERO_FRAMES.find((f) => f.position === "right");

  const snapTransition = (duration: number, delay: number) =>
    prefersReduced ? { duration: 0, delay: 0 } : { duration, delay, ease: SNAP_EASE };

  const editorialTransition = (duration: number, delay: number) =>
    prefersReduced
      ? { duration: 0, delay: 0 }
      : { duration, delay, ease: EDITORIAL_EASE };

  return (
    <section className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip border-b border-[#D8D4CC] bg-[#F7F5F0] pt-[68px]">
      {/* Main Centered Editorial Composition */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-5 pb-6 pt-8 sm:px-8 sm:pb-8 sm:pt-12 lg:px-12">
        {/* Giant Centered Wordmark */}
        <h1
          aria-label={SITE_CONFIG.wordmark}
          className="relative z-0 whitespace-nowrap text-center font-serif text-[clamp(3.15rem,14.8vw,4.5rem)] font-normal uppercase leading-[0.9] tracking-[-0.03em] text-[#111111] [perspective:900px] sm:text-[clamp(4.5rem,13vw,14rem)]"
        >
          {wordmarkChars.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              aria-hidden="true"
              className="inline-block overflow-hidden py-[0.05em] align-bottom"
            >
              <motion.span
                className="inline-block origin-bottom will-change-transform"
                initial={{ y: "-115%", rotateX: 32, rotateZ: -4, opacity: 0 }}
                animate={{ y: "0%", rotateX: 0, rotateZ: 0, opacity: 1 }}
                transition={snapTransition(0.72, idx * 0.02)}
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Layered Editorial Frames overlapping wordmark lower baseline */}
        <div className="relative z-10 -mt-[1.05rem] flex w-full items-center justify-center [perspective:1200px] sm:-mt-[2.2rem] md:-mt-[3.1rem] lg:-mt-[4.2rem]">
          <div className="relative w-full max-w-[335px] sm:max-w-[460px] md:max-w-[500px] lg:max-w-[540px]">
            {/* Left Flanking Frame (tilted -7deg) */}
            {leftFrame && (
              <motion.div
                initial={{ y: 200, rotate: -14, opacity: 0 }}
                animate={{ y: 0, rotate: -7, opacity: 1 }}
                transition={snapTransition(0.8, 0.42)}
                className="absolute -bottom-5 -left-[105px] z-10 hidden aspect-[4/5] w-[165px] will-change-transform sm:block md:-bottom-7 md:-left-[160px] md:w-[215px] lg:-left-[210px] lg:w-[250px]"
              >
                <FramePlate frame={leftFrame} compact />
              </motion.div>
            )}

            {/* Right Flanking Frame (tilted +6deg) */}
            {rightFrame && (
              <motion.div
                initial={{ y: 200, rotate: 13, opacity: 0 }}
                animate={{ y: 0, rotate: 6, opacity: 1 }}
                transition={snapTransition(0.8, 0.5)}
                className="absolute -bottom-4 -right-[105px] z-10 hidden aspect-[4/5] w-[165px] will-change-transform sm:block md:-bottom-6 md:-right-[160px] md:w-[215px] lg:-right-[210px] lg:w-[250px]"
              >
                <FramePlate frame={rightFrame} compact />
              </motion.div>
            )}

            {/* Center Primary Landscape Frame */}
            {centerFrame && (
              <motion.div
                initial={{ y: 180, rotateX: 16, opacity: 0 }}
                animate={{ y: 0, rotateX: 0, opacity: 1 }}
                transition={snapTransition(0.8, 0.14)}
                style={{ transformOrigin: "50% 100%" }}
                className="relative z-20 aspect-[16/10] w-full will-change-transform"
              >
                <FramePlate frame={centerFrame} priority />
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Metadata Bar */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 pb-6 pt-4 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-8 lg:px-12">
        {/* Bottom-left descriptor */}
        <div className="overflow-hidden">
          <motion.p
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={editorialTransition(0.55, 0.58)}
            className="max-w-[360px] font-sans text-[14px] leading-[1.52] text-[#5C5A55] sm:text-[14.5px]"
          >
            {SITE_CONFIG.heroDescriptor}
          </motion.p>
        </div>

        {/* Bottom-right location + scroll cue */}
        <div className="overflow-hidden">
          <motion.div
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={editorialTransition(0.55, 0.65)}
            className="flex items-center gap-3.5 font-mono text-[11.5px] uppercase tracking-[0.08em] text-[#5C5A55] sm:text-[12px]"
          >
            <span className="text-[#111111]">{SITE_CONFIG.location}</span>
            <span className="h-3.5 w-px bg-[#D8D4CC]" aria-hidden="true" />
            <a
              href="#practice"
              className="group inline-flex items-center gap-1.5 text-[#5C5A55] transition-colors duration-200 hover:text-[#111111]"
            >
              <span>{SITE_CONFIG.scrollCue}</span>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.5}
              />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
