"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PROJECTS } from "@/data/projects";
import {
  PRELOADER_RING_DEG,
  PRELOADER_STAGGER_ORDER,
  markPreloaderPlayed,
  shouldRunInitialPreloader,
} from "@/lib/preloaderState";

const DEG_TO_RAD = Math.PI / 180;

// Match EditorialStage HERO_ARC_SLOTS order (wrapping PROJECTS 4, 5, 0, 1, 2, 3).
const ORBIT_INDICES = [4, 5, 0, 1, 2, 3] as const;

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function seg(p: number, a: number, b: number): number {
  return clamp((p - a) / (b - a), 0, 1);
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 4);
}

function damp(cur: number, target: number, lambda: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

export default function SitePreloader() {
  const pathname = usePathname();
  const [active, setActive] = useState(
    () => pathname !== "/" && shouldRunInitialPreloader()
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!active) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      markPreloaderPlayed();
      setActive(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const imageUrls = PROJECTS.map((p) => p.image).filter(
      (url): url is string => Boolean(url)
    );
    const totalImages = imageUrls.length;
    let loadedCount = 0;
    const preloadedImages: HTMLImageElement[] = [];

    for (const url of imageUrls) {
      const img = new window.Image();
      const markLoaded = () => {
        loadedCount += 1;
      };
      img.onload = markLoaded;
      img.onerror = markLoaded;
      img.src = url;
      if (img.complete) {
        markLoaded();
      }
      preloadedImages.push(img);
    }

    let phase: "loading" | "exit" = "loading";
    let loadElapsed = 0;
    let loadP = 0;
    let exitT = 0;
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const W = window.innerWidth;
      const Hh = window.innerHeight;
      const isMobile = W < 640;

      const preCenterX = W / 2;
      const preCenterY = Hh / 2;
      const preW = isMobile
        ? clamp(W * 0.21, 74, 96)
        : clamp(W * 0.095, 108, 144);
      const preH = (preW * 9) / 16;
      const preRx = isMobile
        ? W * 0.34
        : clamp(Math.min(W, Hh) * 0.34, 195, 315);
      const preRy = isMobile
        ? clamp(Hh * 0.27, 155, 235)
        : clamp(Math.min(W, Hh) * 0.34, 175, 290);

      if (phase === "loading") {
        loadElapsed += dt;
        const allLoaded = totalImages === 0 || loadedCount >= totalImages;
        const minTimeProgress = clamp(loadElapsed / 1.5, 0, 1);
        const imgProgress =
          totalImages === 0 ? 1 : loadedCount / Math.max(1, totalImages);
        const targetLoadP =
          loadElapsed >= 2.2
            ? 1
            : Math.min(minTimeProgress, allLoaded ? 1 : 0.35 + 0.6 * imgProgress);
        loadP = damp(loadP, targetLoadP, 7.5, dt);
        if (targetLoadP >= 1 && loadP >= 0.992) {
          loadP = 1;
          phase = "exit";
        }
      } else {
        exitT = clamp(exitT + dt / 0.78, 0, 1);
        if (exitT >= 1) {
          markPreloaderPlayed();
          document.body.style.overflow = prevOverflow;
          setActive(false);
          return;
        }
      }

      const exitEase = phase === "exit" ? easeInOutCubic(exitT) : 0;
      const contentOut =
        phase === "exit" ? smoothstep(seg(exitT, 0, 0.55)) : 0;
      const preDriftRad = phase === "loading" ? (loadP - 1) * 0.48 : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${loadP.toFixed(4)})`;
      }

      if (centerRef.current) {
        const cAlpha = 1 - contentOut;
        centerRef.current.style.opacity = cAlpha.toFixed(3);
        centerRef.current.style.transform = `translate3d(0, ${(
          -14 * contentOut
        ).toFixed(1)}px, 0)`;
      }

      for (let i = 0; i < ORBIT_INDICES.length; i++) {
        const el = frameRefs.current[i];
        if (!el) continue;

        const rad = PRELOADER_RING_DEG[i] * DEG_TO_RAD + preDriftRad;
        const xCenter = preCenterX + preRx * Math.cos(rad);
        const yCenter = preCenterY + preRy * Math.sin(rad);

        let enterScale = 1;
        let enterAlpha = 1;
        if (phase === "loading") {
          const staggerPos = PRELOADER_STAGGER_ORDER[i] ?? i;
          const tIn = seg(
            loadElapsed,
            0.06 + staggerPos * 0.065,
            0.4 + staggerPos * 0.065
          );
          enterScale = lerp(0.72, 1, easeOutQuart(tIn));
          enterAlpha = smoothstep(tIn);
        }

        const scale = enterScale * lerp(1, 0.92, contentOut);
        const alpha = enterAlpha * (1 - contentOut);
        const x = xCenter - preW / 2;
        const y = yCenter - preH / 2;

        el.style.width = `${preW.toFixed(1)}px`;
        el.style.height = `${preH.toFixed(1)}px`;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1
        )}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = alpha.toFixed(3);
      }

      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(0, ${(
          -100 * exitEase
        ).toFixed(3)}%, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      preloadedImages.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      document.body.style.overflow = prevOverflow;
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      data-surface="dark"
      data-site-preloader="true"
      aria-hidden="true"
      className="fixed inset-0 z-[95] overflow-hidden bg-[#000000] will-change-transform"
    >
      {/* 6 Orbiting Borderless 16:9 Project Frames */}
      {ORBIT_INDICES.map((projectIdx, i) => {
        const project = PROJECTS[projectIdx];
        return (
          <div
            key={project.id}
            ref={(el) => {
              frameRefs.current[i] = el;
            }}
            className="pointer-events-none absolute left-0 top-0 overflow-hidden rounded-[6px] bg-[#000000] will-change-transform"
            style={{
              opacity: 0,
              filter: "grayscale(100%)",
              transformOrigin: "50% 50%",
            }}
          >
            {project.image ? (
              <img
                src={project.image}
                alt=""
                draggable={false}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between bg-[#141416] p-2 text-[#FFFFFF]">
                <div className="flex items-center justify-end font-sans text-[12px] text-[#86868B]">
                  <span className="truncate">{project.shortPlatform}</span>
                </div>
                <div className="flex flex-1 items-center justify-center px-1 text-center">
                  <span className="font-serif text-[13px] font-normal leading-tight tracking-[-0.01em] text-[#FFFFFF]">
                    {project.title}
                  </span>
                </div>
                <div className="flex items-center justify-between font-sans text-[12px] text-[#86868B]">
                  <span className="font-mono tabular-nums">{project.year}</span>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Centered Lockup (SERIF & RULE + 1px progress hairline, no year) */}
      <div
        ref={centerRef}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-[opacity,transform]"
      >
        <span className="font-serif text-[clamp(1.1rem,1.6vw,1.35rem)] font-normal uppercase leading-none tracking-[0.18em] text-[#FFFFFF]">
          SERIF <span className="italic text-[#86868B]">&amp;</span> RULE
        </span>

        <div className="mt-6 h-px w-[clamp(140px,18vw,220px)] bg-[#2C2C2E]">
          <span
            ref={barRef}
            className="block h-full w-full origin-left bg-[#FFFFFF] will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
