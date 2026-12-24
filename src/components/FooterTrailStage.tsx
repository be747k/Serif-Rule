"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { PROJECTS, type Project } from "@/data/projects";

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;
const MAX_PLATES = 7;
const AMBIENT_MAX_PLATES = 4;
const SPAWN_DISTANCE_PX = 95;
const TOUCH_DRAG_DISTANCE_PX = 72;
const PLATE_TTL_MS = 1200;
const AMBIENT_INTERVAL_MS = 1100;
const AMBIENT_TTL_MS = 2100;

const AMBIENT_POINTS: readonly [number, number][] = [
  [0.24, 0.48],
  [0.52, 0.56],
  [0.76, 0.46],
  [0.38, 0.42],
  [0.64, 0.58],
  [0.3, 0.54],
];

const DESKTOP_SIZES: readonly [number, number][] = [
  [260, 160],
  [200, 230],
  [280, 170],
  [210, 210],
  [250, 155],
  [220, 240],
];

const MOBILE_SIZES: readonly [number, number][] = [
  [136, 86],
  [114, 130],
  [146, 92],
  [112, 112],
  [132, 82],
  [116, 126],
];

interface TrailPlate {
  id: number;
  project: Project;
  left: number;
  top: number;
  width: number;
  height: number;
  zIndex: number;
}

function TrailPlateContent({ project }: { project: Project }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={project.title}
        draggable={false}
        className="h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <div className="flex h-full w-full bg-[#F5F5F7] p-2 text-[#1D1D1F]">
      <div className="flex h-full w-full flex-col justify-between border border-[#D2D2D7] p-2.5">
        <div className="flex items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.12em]">
          <span className="font-medium text-[#1D1D1F]">{project.index}</span>
          <span className="text-[#6E6E73]">{project.shortPlatform}</span>
        </div>

        <div className="flex flex-1 items-center justify-center px-1 text-center">
          <span className="font-serif text-[clamp(1.1rem,2vw,1.65rem)] font-normal leading-[1] tracking-[-0.02em] text-[#1D1D1F]">
            {project.title}
          </span>
        </div>

        <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.1em] text-[#6E6E73]">
          <span>{project.year}</span>
          <span>ARCHIVE</span>
        </div>
      </div>
    </div>
  );
}

function clampVal(v: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, v));
}

export default function FooterTrailStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const nextIdRef = useRef(1);
  const seqRef = useRef(0);
  const zCounterRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());
  const ambientIntervalRef = useRef<number | null>(null);
  const ambientIndexRef = useRef(0);

  const [prefersReduced, setPrefersReduced] = useState(false);
  const [plates, setPlates] = useState<TrailPlate[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
      if (ambientIntervalRef.current !== null) {
        window.clearInterval(ambientIntervalRef.current);
        ambientIntervalRef.current = null;
      }
    };
  }, []);

  const spawnPlate = useCallback(
    (
      x: number,
      y: number,
      rectWidth: number,
      rectHeight: number,
      ttlMs = PLATE_TTL_MS,
      maxPlates = MAX_PLATES
    ) => {
      if (rectWidth <= 0 || rectHeight <= 0) return;

      const seq = seqRef.current++;
      const project = PROJECTS[seq % PROJECTS.length];
      const isMobile = rectWidth < 768;
      const sizePool = isMobile ? MOBILE_SIZES : DESKTOP_SIZES;
      const [width, height] = sizePool[seq % sizePool.length];

      const left = clampVal(x - width / 2, -20, rectWidth - width + 20);
      const top = clampVal(y - height / 2, 24, rectHeight - height - 24);

      const id = nextIdRef.current++;
      const zIndex = zCounterRef.current++;

      const newPlate: TrailPlate = {
        id,
        project,
        left,
        top,
        width,
        height,
        zIndex,
      };

      setPlates((prev) => {
        const next = [...prev, newPlate];
        while (next.length > maxPlates) {
          const evicted = next.shift();
          if (evicted) {
            const existingTimer = timersRef.current.get(evicted.id);
            if (existingTimer !== undefined) {
              window.clearTimeout(existingTimer);
              timersRef.current.delete(evicted.id);
            }
          }
        }
        return next;
      });

      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        setPlates((prev) => prev.filter((item) => item.id !== id));
      }, ttlMs);
      timersRef.current.set(id, timerId);
    },
    []
  );

  // Live ambient plate cycle on mobile/touch while scrolled into view
  useEffect(() => {
    if (prefersReduced) return;
    const stage = stageRef.current;
    if (!stage) return;

    const isTouchViewport =
      window.innerWidth < 768 ||
      window.matchMedia("(pointer: coarse)").matches;
    if (!isTouchViewport || typeof IntersectionObserver === "undefined") return;

    const spawnAmbient = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const [rx, ry] =
        AMBIENT_POINTS[ambientIndexRef.current % AMBIENT_POINTS.length];
      ambientIndexRef.current += 1;
      spawnPlate(
        rect.width * rx,
        rect.height * ry,
        rect.width,
        rect.height,
        AMBIENT_TTL_MS,
        AMBIENT_MAX_PLATES
      );
    };

    const stopAmbient = () => {
      if (ambientIntervalRef.current !== null) {
        window.clearInterval(ambientIntervalRef.current);
        ambientIntervalRef.current = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          if (ambientIntervalRef.current === null) {
            spawnAmbient();
            ambientIntervalRef.current = window.setInterval(
              spawnAmbient,
              AMBIENT_INTERVAL_MS
            );
          }
        } else {
          stopAmbient();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(stage);
    return () => {
      observer.disconnect();
      stopAmbient();
    };
  }, [prefersReduced, spawnPlate]);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (prefersReduced) return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const threshold =
        e.pointerType === "mouse" ? SPAWN_DISTANCE_PX : TOUCH_DRAG_DISTANCE_PX;
      const last = lastPosRef.current;
      if (last) {
        const dist = Math.hypot(x - last.x, y - last.y);
        if (dist < threshold) return;
      }

      lastPosRef.current = { x, y };
      spawnPlate(x, y, rect.width, rect.height, PLATE_TTL_MS, MAX_PLATES);
    },
    [prefersReduced, spawnPlate]
  );

  const handlePointerLeave = useCallback(() => {
    lastPosRef.current = null;
  }, []);

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (prefersReduced || e.pointerType === "mouse") return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      lastPosRef.current = { x, y };
      spawnPlate(x, y, rect.width, rect.height, PLATE_TTL_MS, MAX_PLATES);
    },
    [prefersReduced, spawnPlate]
  );

  return (
    <div
      ref={stageRef}
      data-cursor="hide"
      data-surface="dark"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onPointerDown={handlePointerDown}
      className="relative isolate h-[250px] w-full cursor-crosshair select-none overflow-hidden border-t border-[#2C2C2E] bg-[#000000] sm:h-[380px] lg:h-[460px]"
    >
      {/* Spawned Image Plates Layer (z-10) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
      >
        {prefersReduced ? (
          <div className="relative flex h-full w-full items-center justify-center">
            <div className="h-[130px] w-[200px] -translate-x-10 translate-y-4 overflow-hidden rounded-[2px] border border-[#2C2C2E]/60 sm:h-[175px] sm:w-[275px] sm:-translate-x-24">
              <TrailPlateContent project={PROJECTS[0]} />
            </div>
            <div className="h-[145px] w-[135px] overflow-hidden rounded-[2px] border border-[#2C2C2E]/60 sm:h-[225px] sm:w-[200px]">
              <TrailPlateContent project={PROJECTS[1]} />
            </div>
            <div className="h-[130px] w-[200px] translate-x-10 -translate-y-4 overflow-hidden rounded-[2px] border border-[#2C2C2E]/60 sm:h-[175px] sm:w-[275px] sm:translate-x-24">
              <TrailPlateContent project={PROJECTS[3]} />
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {plates.map((plate) => (
              <motion.div
                key={plate.id}
                initial={{ opacity: 0, scale: 0.84 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: 0.94,
                  transition: { duration: 0.45, ease: EASE_OUT_APPLE },
                }}
                transition={{ duration: 0.35, ease: EASE_OUT_APPLE }}
                className="absolute overflow-hidden rounded-[2px] border border-[#2C2C2E]/60 will-change-transform"
                style={{
                  left: `${plate.left}px`,
                  top: `${plate.top}px`,
                  width: `${plate.width}px`,
                  height: `${plate.height}px`,
                  zIndex: plate.zIndex,
                }}
              >
                <TrailPlateContent project={plate.project} />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Oversized mix-blend-difference Wordmark Layer (z-20) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 mix-blend-difference">
        <span className="whitespace-nowrap font-sans text-[clamp(3.1rem,11.8vw,11.5rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-[#FFFFFF]">
          SERIF{" "}
          <span className="font-serif font-normal italic">&amp;</span> RULE
        </span>
      </div>

      {/* Minimal Micro-Chrome Layer (z-30) */}
      <div className="pointer-events-none absolute inset-0 z-30 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#86868B] sm:text-[10px]">
        <span className="absolute left-4 top-3.5 sm:hidden">
          ARCHIVE&nbsp;&nbsp;/&nbsp;&nbsp;LIVE
        </span>
        <span className="absolute left-6 top-5 hidden sm:left-10 sm:block lg:left-14">
          SELECTED ARCHIVE&nbsp;&nbsp;/&nbsp;&nbsp;INTERACTIVE
        </span>

        <span className="absolute right-4 top-3.5 sm:right-10 sm:top-5 md:hidden">
          TAP OR DRAG
        </span>
        <span className="absolute right-6 top-5 hidden sm:right-10 md:block lg:right-14">
          MOVE CURSOR TO REVEAL
        </span>

        <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between sm:inset-x-10 sm:bottom-5 lg:inset-x-14">
          <span>&copy; 2026 SERIF &amp; RULE</span>
          <span>MUMBAI, IN</span>
        </div>
      </div>
    </div>
  );
}
