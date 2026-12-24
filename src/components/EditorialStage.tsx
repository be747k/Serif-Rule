"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Globe,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { PROJECTS, type Project } from "@/data/projects";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface EditorialStageProps {
  onSelectProject: (project: Project, originRect: DOMRect) => void;
  onOpenInquiry: () => void;
  onExploreWork: () => void;
  prefersReduced: boolean;
}

const HERO_STATES = [
  {
    key: "storefronts",
    noun: "storefronts",
    outcome: "convert.",
    badgeBg: "#FF3B30",
    Icon: ShoppingBag,
  },
  {
    key: "websites",
    noun: "websites",
    outcome: "perform.",
    badgeBg: "#0071E3",
    Icon: Globe,
  },
  {
    key: "identities",
    noun: "identities",
    outcome: "endure.",
    badgeBg: "#1D1D1F",
    Icon: Sparkles,
  },
] as const;

const SWAP_EASE = [0.22, 1, 0.36, 1] as const;

function KineticWord({ word, delay = 0 }: { word: string; delay?: number }) {
  const sizerRef = useRef<HTMLSpanElement | null>(null);
  const [widthState, setWidthState] = useState<{
    width: number | null;
    animate: boolean;
  }>({ width: null, animate: false });

  const measure = useCallback((shouldAnimate: boolean) => {
    const el = sizerRef.current;
    if (!el) return;
    const raw = el.getBoundingClientRect().width;
    if (raw <= 0) return;
    const nextWidth = Math.ceil(raw) + 2;
    setWidthState((prev) => {
      if (prev.width === nextWidth) return prev;
      return {
        width: nextWidth,
        animate: prev.width !== null && shouldAnimate,
      };
    });
  }, []);

  useIsomorphicLayoutEffect(() => {
    measure(true);
  }, [word, measure]);

  useEffect(() => {
    const handleResize = () => measure(false);
    window.addEventListener("resize", handleResize);

    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measure(false);
      });
    }

    return () => {
      active = false;
      window.removeEventListener("resize", handleResize);
    };
  }, [measure]);

  const delayMs = Math.round(delay * 1000);

  return (
    <span
      data-kinetic-word={word}
      className="relative inline-flex h-[1.18em] items-center overflow-hidden align-middle leading-[1.06]"
      style={{
        width: widthState.width !== null ? `${widthState.width}px` : "auto",
        transition: widthState.animate
          ? `width 620ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`
          : "none",
      }}
    >
      <span
        ref={sizerRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 w-max whitespace-nowrap leading-[1.06]"
      >
        {word}
      </span>

      {widthState.width === null ? (
        <span className="inline-flex h-full items-center whitespace-nowrap leading-[1.06]">
          {word}
        </span>
      ) : (
        <AnimatePresence initial={false}>
          <motion.span
            key={word}
            initial={{ y: "88%", opacity: 0, filter: "blur(5px)" }}
            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "-88%", opacity: 0, filter: "blur(5px)" }}
            transition={{ duration: 0.62, delay, ease: SWAP_EASE }}
            className="absolute inset-0 flex items-center justify-center whitespace-nowrap leading-[1.06]"
          >
            {word}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}

function PersistentHeroBadge({
  stateKey,
  badgeBg,
  Icon,
}: {
  stateKey: string;
  badgeBg: string;
  Icon: LucideIcon;
}) {
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const prevKeyRef = useRef(stateKey);

  useEffect(() => {
    if (prevKeyRef.current === stateKey) return;
    prevKeyRef.current = stateKey;
    const el = badgeRef.current;
    if (!el || typeof el.animate !== "function") return;
    el.animate(
      [
        { transform: "rotate(-6deg) scale(1)" },
        { transform: "rotate(-10deg) scale(0.92)", offset: 0.35 },
        { transform: "rotate(-5deg) scale(1.03)", offset: 0.72 },
        { transform: "rotate(-6deg) scale(1)" },
      ],
      {
        duration: 550,
        delay: 50,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }
    );
  }, [stateKey]);

  return (
    <motion.span
      ref={badgeRef}
      data-hero-badge="true"
      aria-hidden="true"
      className="relative inline-flex h-[0.94em] w-[0.94em] shrink-0 -rotate-[6deg] items-center justify-center overflow-hidden rounded-[0.22em] text-[#FFFFFF] shadow-[0_10px_24px_rgba(0,0,0,0.14)]"
      initial={false}
      animate={{ backgroundColor: badgeBg }}
      transition={{ duration: 0.55, delay: 0.05, ease: SWAP_EASE }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={stateKey}
          initial={{ y: "55%", scale: 0.65, opacity: 0, rotate: -14 }}
          animate={{ y: "0%", scale: 1, opacity: 1, rotate: 0 }}
          exit={{ y: "-55%", scale: 0.65, opacity: 0, rotate: 14 }}
          transition={{ duration: 0.5, delay: 0.05, ease: SWAP_EASE }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Icon className="h-[0.52em] w-[0.52em]" strokeWidth={2.2} />
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

interface Pose {
  x: number;
  y: number;
  r: number;
  s: number;
}

interface LayoutMetrics {
  W: number;
  Hh: number;
  isMobile: boolean;
  isPortraitTablet: boolean;
  isCompact: boolean;
  cw: number;
  ch: number;
  heroBottom: number;
  availH: number;
}

const MOUNT_ORDER = [2, 3, 1, 4, 0, 5];
const MOBILE_FAN_Z = [20, 22, 26, 25, 22, 20];

const PRACTICE_WORDS: { text: string; muted?: boolean; breakAfter?: boolean }[] = [
  { text: "No", muted: true },
  { text: "packages.", muted: true },
  { text: "No", muted: true },
  { text: "presets.", muted: true, breakAfter: true },
  { text: "Only" },
  { text: "what" },
  { text: "your" },
  { text: "brand" },
  { text: "needs." },
];

const PORTAL_TOP_WORDS: { text: string; muted?: boolean }[] = [
  { text: "Not", muted: true },
  { text: "just", muted: true },
  { text: "visuals." },
];

const PORTAL_BOT_WORDS: { text: string; muted?: boolean }[] = [
  { text: "Systems" },
  { text: "built", muted: true },
  { text: "to", muted: true },
  { text: "run." },
];

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function eOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function eIO(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function eBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function seg(p: number, a: number, b: number): number {
  return clamp((p - a) / (b - a), 0, 1);
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function damp(cur: number, target: number, lambda: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

function getLayoutMetrics(
  W: number,
  Hh: number,
  heroBottom = 0
): LayoutMetrics {
  const isMobile = W < 640;
  const isPortraitTablet = W >= 640 && W <= 1120 && Hh > W;
  const isCompact = isMobile || isPortraitTablet;

  const resolvedHeroBottom = heroBottom > 0 ? heroBottom : Hh * 0.36;
  const bottomReserve = 52;
  const availH = Math.max(220, Hh - bottomReserve - resolvedHeroBottom);

  let cw: number;
  if (isMobile) {
    cw = clamp(Math.min(W * 0.54, (availH * 0.72) / 1.34), 156, 232);
  } else if (isPortraitTablet) {
    cw = clamp(Math.min(W * 0.22, (availH * 0.68) / 1.34), 150, 210);
  } else if (Hh < 820) {
    cw = clamp(Math.min(W / 1440, Hh / 880) * 194, 146, 198);
  } else {
    cw = clamp(Math.min(W / 1440, Hh / 860) * 204, 164, 214);
  }

  return {
    W,
    Hh,
    isMobile,
    isPortraitTablet,
    isCompact,
    cw,
    ch: (cw * 4) / 3,
    heroBottom: resolvedHeroBottom,
    availH,
  };
}

function fanPose(i: number, m: LayoutMetrics): Pose {
  const { W, Hh, isMobile, isCompact, cw, ch, heroBottom, availH } = m;
  const n = 6;
  const offset = i - (n - 1) / 2; // -2.5 .. +2.5

  if (isCompact) {
    const fanCenterY = heroBottom + availH * (isMobile ? 0.48 : 0.47);

    if (isMobile) {
      const maxRotDeg = 10;
      const maxRotRad = (maxRotDeg * Math.PI) / 180;
      const outerHalfW =
        (cw * Math.cos(maxRotRad) + ch * Math.sin(maxRotRad)) / 2;
      const R = W * 1.25;
      const safeStep = Math.max(20, (W * 0.95 - 2 * outerHalfW) / 5);
      const nominalStep = Math.max(24, (W * 0.94 - cw) / 5);
      const mobileStep = Math.min(nominalStep, safeStep);
      const stepAngRad = 2 * Math.asin(Math.min(1, mobileStep / (2 * R)));
      const ang = offset * stepAngRad;
      const cy = fanCenterY + R;

      return {
        x: W / 2 + Math.sin(ang) * R,
        y: cy - Math.cos(ang) * R,
        r: offset * 4,
        s: 1,
      };
    }

    const maxRotDeg = 12;
    const maxRotRad = (maxRotDeg * Math.PI) / 180;
    const outerHalfW = (cw * Math.cos(maxRotRad) + ch * Math.sin(maxRotRad)) / 2;
    const maxSpreadX = Math.max(36, W * 0.46 - outerHalfW);
    const desiredGap = W < 900 ? 0.78 : 0.94;
    const stepX = Math.min(cw * desiredGap, maxSpreadX / 2.5);
    const archDrop = Math.pow(Math.abs(offset) / 2.5, 2) * 42;
    const rot = offset * 4.8;

    return {
      x: W / 2 + offset * stepX,
      y: fanCenterY + archDrop,
      r: rot,
      s: 1,
    };
  }

  const CARD_GAP = 1.07;
  const R = Math.max(1250, W * 0.96);
  const stepAng = (cw * CARD_GAP) / R;
  const ang = offset * stepAng;

  const baseCenter = Hh < 820 ? Hh * 0.75 : Hh * 0.73;
  const minSafeCenter = 382 + ch / 2;
  const yCenter = Math.max(baseCenter, minSafeCenter);
  const archDrop = R - Math.cos(ang) * R;
  const rot = offset * 4.8;

  return {
    x: W / 2 + Math.sin(ang) * R,
    y: yCenter + archDrop * 0.7,
    r: rot,
    s: 1,
  };
}

function scatPose(i: number, m: LayoutMetrics): Pose {
  const { W, Hh, isMobile, isCompact, cw, ch } = m;

  if (isCompact) {
    // 3 cards across top edge, 3 cards across bottom edge -> 30%-70% center 100% clear
    const topSpots: [number, number, number][] = [
      [0.16, 0.16, -9],
      [0.5, 0.15, 2],
      [0.84, 0.16, 9],
    ];
    const botSpots: [number, number, number][] = [
      [0.16, 0.85, 8],
      [0.5, 0.86, -2],
      [0.84, 0.85, -8],
    ];
    const [fx, fy, rot] = i < 3 ? topSpots[i] : botSpots[i - 3];
    return {
      x: W * fx,
      y: Hh * fy,
      r: rot,
      s: isMobile ? Math.min(0.56, (Hh * 0.18) / ch) : 0.74,
    };
  }

  const edgeX = Math.max(cw * 0.62, W * 0.105);
  const spots: [number, number, number][] = [
    [edgeX, Hh * 0.25, -14],
    [W - edgeX, Hh * 0.24, 13],
    [edgeX * 0.85, Hh * 0.62, -9],
    [W - edgeX * 0.85, Hh * 0.63, 10],
    [edgeX * 1.65, Hh * 0.86, -16],
    [W - edgeX * 1.65, Hh * 0.85, 14],
  ];
  const [x, y, rot] = spots[i];
  return { x, y, r: rot, s: 0.88 };
}

function pilePose(i: number, m: LayoutMetrics): Pose {
  const { W, Hh } = m;
  const offsets: [number, number, number][] = [
    [-28, 12, -9],
    [24, -10, 7],
    [-16, -16, -4],
    [18, 14, 5],
    [-6, 4, -2],
    [6, -4, 3],
  ];
  const [ox, oy, rot] = offsets[i];
  return { x: W / 2 + ox, y: Hh * 0.5 + oy, r: rot, s: 0.96 };
}

function arcPose(i: number, m: LayoutMetrics, sweep: number): Pose {
  const { W, Hh, isMobile, isCompact, cw } = m;
  const d = i - sweep;

  if (isCompact) {
    const R = isMobile ? W * 1.08 : W * 1.05;
    const stepAng = isMobile ? 0.5 : 0.3;
    const ang = d * stepAng;
    const yCenter = isMobile ? Hh * 0.44 : Hh * 0.46;
    const focus = Math.max(0, 1 - Math.abs(d) * 1.15);
    return {
      x: W / 2 + Math.sin(ang) * R,
      y: yCenter + (R - Math.cos(ang) * R) - focus * (isMobile ? 12 : 18),
      r: ang * (180 / Math.PI) * 0.7,
      s: isMobile ? 0.82 + focus * 0.2 : 0.88 + focus * 0.24,
    };
  }

  const R = W * 0.72;
  const stepAng = 0.265;
  const ang = d * stepAng;
  const cy = Hh * 0.74 + R - cw * 0.85;
  const focus = Math.max(0, 1 - Math.abs(d) * 1.15);
  return {
    x: W / 2 + Math.sin(ang) * R,
    y: cy - Math.cos(ang) * R - focus * 18,
    r: ang * (180 / Math.PI) * 0.75,
    s: 0.9 + focus * 0.18,
  };
}

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    r: lerp(a.r, b.r, t),
    s: lerp(a.s, b.s, t),
  };
}

function CardPlate({ project, idx }: { project: Project; idx: number }) {
  const isItalic = idx % 2 === 1;
  const hoverBorderClass = project.isDark
    ? "group-hover:!border-[#FFFFFF]"
    : "group-hover:!border-[#0071E3]";
  const shadowClass = project.isDark
    ? "shadow-[0_24px_48px_rgba(0,0,0,0.22)] group-hover:shadow-[0_32px_60px_rgba(0,0,0,0.3)]"
    : "shadow-[0_18px_40px_rgba(0,0,0,0.10)] group-hover:shadow-[0_26px_52px_rgba(0,0,0,0.16)]";

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[6px] border transition-[border-color,box-shadow] duration-200 ${hoverBorderClass} ${shadowClass}`}
      style={{
        backgroundColor: project.cardBg,
        borderColor: project.cardBorder,
        color: project.cardInk,
      }}
    >
      {project.image ? (
        <>
          <img
            src={project.image}
            alt={project.title}
            draggable={false}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[#D2D2D7] bg-[#FFFFFF]/95 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#1D1D1F] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <span>{project.index}</span>
            <span>VIEW</span>
          </div>
        </>
      ) : (
        <div className="relative h-full w-full p-2.5 sm:p-3.5">
          <div
            className="flex h-full w-full flex-col justify-between border p-2.5 sm:p-3"
            style={{ borderColor: project.cardBorder }}
          >
            <div className="flex items-center justify-between gap-2 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.08em] max-sm:text-[8.5px]">
              <span className="shrink-0 font-medium">{project.index}</span>
              <span
                className="shrink-0 text-right"
                style={{ color: project.cardMuted }}
              >
                {project.shortPlatform}
              </span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-1 text-center">
              <span
                className="mb-2 block h-px w-6 sm:mb-2.5 sm:w-7"
                style={{ backgroundColor: project.cardBorder }}
              />
              <span
                className={`whitespace-nowrap font-serif text-[clamp(1.3rem,4.6vw,1.75rem)] font-normal leading-[0.98] tracking-[-0.02em] sm:text-[clamp(1rem,1.85vw,1.9rem)] ${
                  isItalic ? "italic" : ""
                }`}
              >
                {project.shortMark}
              </span>
              <span
                className="mt-2 block h-px w-6 sm:mt-2.5 sm:w-7"
                style={{ backgroundColor: project.cardBorder }}
              />
            </div>

            <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.1em] sm:text-[9px]">
              <span style={{ color: project.cardMuted }}>{project.year}</span>
              <span className="font-medium transition-opacity duration-200 group-hover:opacity-75">
                VIEW
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EditorialStage({
  onSelectProject,
  onOpenInquiry,
  onExploreWork,
  prefersReduced,
}: EditorialStageProps) {
  const storyRef = useRef<HTMLElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const heroBlockRef = useRef<HTMLDivElement | null>(null);
  const heroBottomRef = useRef<number>(0);
  const heroCtaRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const practiceRef = useRef<HTMLDivElement | null>(null);
  const practiceWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const practiceSubRef = useRef<HTMLDivElement | null>(null);
  const captionWrapRef = useRef<HTMLDivElement | null>(null);
  const captionLinkRef = useRef<HTMLAnchorElement | null>(null);
  const cap1Ref = useRef<HTMLDivElement | null>(null);
  const cap2Ref = useRef<HTMLDivElement | null>(null);
  const cap3Ref = useRef<HTMLDivElement | null>(null);

  const portalRef = useRef<HTMLDivElement | null>(null);
  const portalTopWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const portalBotWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const portalRuleRef = useRef<HTMLSpanElement | null>(null);
  const portalEmblemRef = useRef<HTMLDivElement | null>(null);
  const portalDimRef = useRef<HTMLDivElement | null>(null);

  const [activeArcIndex, setActiveArcIndex] = useState(0);
  const [heroStateIdx, setHeroStateIdx] = useState(0);
  const hoverIdxRef = useRef(-1);
  const lastArcIdxRef = useRef(0);
  const heroVisibleRef = useRef(true);

  useEffect(() => {
    if (prefersReduced) {
      setHeroStateIdx(0);
      return;
    }
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible" && heroVisibleRef.current) {
        setHeroStateIdx((prev) => (prev + 1) % HERO_STATES.length);
      }
    }, 3800);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const animateCaption = useCallback((dir: number) => {
    const fromY = dir >= 0 ? "105%" : "-105%";
    [cap1Ref.current, cap2Ref.current, cap3Ref.current].forEach((el, idx) => {
      if (!el || typeof el.animate !== "function") return;
      el.animate(
        [{ transform: `translateY(${fromY})` }, { transform: "translateY(0%)" }],
        {
          duration: 560,
          delay: idx * 38,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        }
      );
    });
  }, []);

  const measureHeroBottom = useCallback(() => {
    const el = heroBlockRef.current;
    if (!el) return;
    const nextBottom = el.offsetTop + el.offsetHeight;
    if (nextBottom > 0) heroBottomRef.current = nextBottom;
  }, []);

  useIsomorphicLayoutEffect(() => {
    measureHeroBottom();
  }, [measureHeroBottom, prefersReduced]);

  useEffect(() => {
    const el = heroBlockRef.current;
    if (!el) return;

    const handleResize = () => measureHeroBottom();
    window.addEventListener("resize", handleResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => measureHeroBottom());
      ro.observe(el);
    }

    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measureHeroBottom();
      });
    }

    return () => {
      active = false;
      window.removeEventListener("resize", handleResize);
      ro?.disconnect();
    };
  }, [measureHeroBottom]);

  useEffect(() => {
    if (prefersReduced) return;

    const storyEl = storyRef.current;
    if (!storyEl) return;

    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    let sy = window.scrollY;
    const initRect = storyEl.getBoundingClientRect();
    const initStoryTop = initRect.top + sy;
    const initSpan = Math.max(1, storyEl.offsetHeight - window.innerHeight);
    const initRawP = clamp((sy - initStoryTop) / initSpan, 0, 1);

    const cardP = new Float32Array(6);
    cardP.fill(initRawP);
    const hoverPulls = new Float32Array(6);
    const mountStart = performance.now();
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetY = window.scrollY;
      const metrics = getLayoutMetrics(
        window.innerWidth,
        window.innerHeight,
        heroBottomRef.current
      );
      const { Hh, isMobile, isCompact, cw, ch } = metrics;
      const isTouchLike = isCompact || coarsePointer;

      sy = damp(sy, targetY, isTouchLike ? 13 : 10, dt);
      if (Math.abs(targetY - sy) < 0.25) sy = targetY;

      const rect = storyEl.getBoundingClientRect();
      const storyTop = rect.top + targetY;
      const storySpan = Math.max(1, storyEl.offsetHeight - Hh);
      const rawP = clamp((sy - storyTop) / storySpan, 0, 1);
      heroVisibleRef.current = rawP <= 0.1;

      // 1. Hero Header lifts and fades softly from pixel 1 inside the sticky stage (0.00 -> 0.12)
      const heroOverlay = heroOverlayRef.current;
      if (heroOverlay) {
        const heroExit = smoothstep(seg(rawP, 0.0, 0.12));
        heroOverlay.style.opacity = (1 - heroExit).toFixed(3);
        heroOverlay.style.transform = `translate3d(0, ${(-36 * heroExit).toFixed(
          1
        )}px, 0) scale(${(1 - 0.025 * heroExit).toFixed(4)})`;
        heroOverlay.style.visibility = heroExit >= 0.999 ? "hidden" : "visible";
      }
      if (heroCtaRef.current) {
        heroCtaRef.current.style.pointerEvents = rawP < 0.08 ? "auto" : "none";
      }

      const elapsedSec = (now - mountStart) / 1000;

      const cardsDisabled = rawP > 0.83;
      const sweepGlobal = seg(rawP, 0.5, 0.82) * 5;
      const nearestArc = clamp(Math.round(sweepGlobal), 0, 5);

      if (nearestArc !== lastArcIdxRef.current) {
        const dir = nearestArc >= lastArcIdxRef.current ? 1 : -1;
        lastArcIdxRef.current = nearestArc;
        setActiveArcIndex(nearestArc);
        animateCaption(dir);
      }

      for (let i = 0; i < 6; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const cardLambda = Math.max(5.4, 7.5 - i * 0.35);
        cardP[i] = damp(cardP[i], rawP, cardLambda, dt);
        if (Math.abs(rawP - cardP[i]) < 0.0002) cardP[i] = rawP;
        const cp = cardP[i];

        // Balanced editorial runway: immediate pixel-1 scatter, generous dwell on each beat
        const pScat = smoothstep(seg(cp, 0.0, 0.16));
        const pPile = eIO(seg(cp, 0.3, 0.42));
        const pArc = eIO(seg(cp, 0.42, 0.5));
        const pRot = seg(cp, 0.5, 0.82) * 5;

        const poseFan = fanPose(i, metrics);
        const poseScat = scatPose(i, metrics);
        const posePile = pilePose(i, metrics);
        const poseArc = arcPose(i, metrics, pRot);

        let pose = lerpPose(poseFan, poseScat, pScat);
        pose = lerpPose(pose, posePile, pPile);
        pose = lerpPose(pose, poseArc, pArc);

        const orderIdx = MOUNT_ORDER.indexOf(i);
        const delay = 0.08 + orderIdx * 0.055;
        const mRaw = clamp((elapsedSec - delay) / 0.65, 0, 1);
        const mEase = eBack(mRaw);
        const mountOffsetY = (1 - mEase) * (Hh * 0.42);

        const wantsPull = hoverIdxRef.current === i && !cardsDisabled ? 1 : 0;
        hoverPulls[i] = damp(hoverPulls[i], wantsPull, 12, dt);
        const pull = hoverPulls[i];

        const yFinal = pose.y + mountOffsetY - pull * 26;
        const rotFinal = lerp(pose.r, pose.r * 0.5, pull);
        const scaleFinal = pose.s * (1 + pull * 0.045);
        const xFinal = pose.x - cw / 2;
        const topFinal = yFinal - ch / 2;

        const inArc = smoothstep(seg(cp, 0.44, 0.5));
        const arcDist = Math.abs(i - pRot);
        const arcOpacity =
          inArc > 0 ? lerp(1, arcDist < 0.75 || pull > 0.2 ? 1 : 0.42, inArc) : 1;

        el.style.width = `${cw.toFixed(1)}px`;
        el.style.height = `${ch.toFixed(1)}px`;
        el.style.transform = `translate3d(${xFinal.toFixed(1)}px, ${topFinal.toFixed(
          1
        )}px, 0) rotate(${rotFinal.toFixed(2)}deg) scale(${scaleFinal.toFixed(3)})`;
        el.style.opacity = (mRaw > 0 ? arcOpacity : 0).toFixed(3);
        el.style.pointerEvents = cardsDisabled ? "none" : "auto";

        const zBase =
          pull > 0.15
            ? 95
            : inArc > 0.2
              ? Math.round(60 - arcDist * 10)
              : isMobile && pScat < 0.5
                ? MOBILE_FAN_Z[i]
                : 20 + i;
        el.style.zIndex = String(zBase);
      }

      // Phase 2 Practice Statement: gently enters 0.09 -> 0.18, holds 0.18 -> 0.28, exits 0.28 -> 0.35
      const pracEl = practiceRef.current;
      if (pracEl) {
        const enter = smoothstep(seg(rawP, 0.09, 0.18));
        const exit = smoothstep(seg(rawP, 0.28, 0.35));
        const vis = enter * (1 - exit);
        const pracY = lerp(18, 0, enter) + lerp(0, -14, exit);
        pracEl.style.opacity = vis.toFixed(3);
        pracEl.style.transform = `translate3d(0, ${pracY.toFixed(1)}px, 0)`;
        pracEl.style.pointerEvents = vis > 0.5 ? "auto" : "none";

        practiceWordRefs.current.forEach((wordEl, idx) => {
          if (!wordEl) return;
          const start = idx * 0.05;
          const wp = smoothstep(clamp((enter - start) / 0.5, 0, 1));
          const blur = (1 - wp) * 4;
          wordEl.style.opacity = wp.toFixed(3);
          wordEl.style.transform = `translate3d(0, ${((1 - wp) * 0.24).toFixed(
            3
          )}em, 0)`;
          wordEl.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
        });

        const sub = practiceSubRef.current;
        if (sub) {
          const sp = smoothstep(seg(rawP, 0.12, 0.2));
          sub.style.opacity = sp.toFixed(3);
          sub.style.transform = `translate3d(0, ${((1 - sp) * 14).toFixed(1)}px, 0)`;
        }
      }

      // Phase 4 Mask-Slide Caption Stack
      const capWrap = captionWrapRef.current;
      if (capWrap) {
        const cIn = smoothstep(seg(rawP, 0.46, 0.52));
        const cOut = 1 - smoothstep(seg(rawP, 0.79, 0.83));
        const cVis = cIn * cOut;
        capWrap.style.opacity = cVis.toFixed(3);
        capWrap.style.transform = `translate3d(0, ${((1 - cIn) * 14).toFixed(1)}px, 0)`;
        if (captionLinkRef.current) {
          captionLinkRef.current.style.pointerEvents = cVis > 0.5 ? "auto" : "none";
        }
      }

      // Phase 5 Center Clip-Path Portal Reveal (0.82 -> 0.96)
      const portal = portalRef.current;
      if (portal) {
        const pSky = eIO(seg(rawP, 0.82, 0.96));
        if (pSky <= 0.001) {
          portal.style.visibility = "hidden";
          portal.style.clipPath = "inset(42% 40% 42% 40%)";
        } else {
          portal.style.visibility = "visible";
          const topB = (1 - pSky) * 42;
          const sideX = (1 - pSky) * 40;
          portal.style.clipPath = `inset(${topB.toFixed(2)}% ${sideX.toFixed(
            2
          )}% ${topB.toFixed(2)}% ${sideX.toFixed(2)}%)`;

          const textEnter = seg(rawP, 0.87, 0.96);
          portalTopWordRefs.current.forEach((wEl, idx) => {
            if (!wEl) return;
            const wp = smoothstep(clamp((textEnter - idx * 0.1) / 0.55, 0, 1));
            wEl.style.opacity = wp.toFixed(3);
            wEl.style.transform = `translate3d(0, ${((1 - wp) * 16).toFixed(
              1
            )}px, 0)`;
            wEl.style.filter = wp < 0.99 ? `blur(${((1 - wp) * 4).toFixed(2)}px)` : "none";
          });

          portalBotWordRefs.current.forEach((wEl, idx) => {
            if (!wEl) return;
            const wp = smoothstep(clamp((textEnter - 0.12 - idx * 0.09) / 0.55, 0, 1));
            wEl.style.opacity = wp.toFixed(3);
            wEl.style.transform = `translate3d(0, ${((1 - wp) * 16).toFixed(
              1
            )}px, 0)`;
            wEl.style.filter = wp < 0.99 ? `blur(${((1 - wp) * 4).toFixed(2)}px)` : "none";
          });

          if (portalRuleRef.current) {
            const rp = smoothstep(seg(rawP, 0.85, 0.95));
            portalRuleRef.current.style.transform = `scaleY(${rp.toFixed(3)})`;
          }

          if (portalEmblemRef.current) {
            portalEmblemRef.current.style.opacity = smoothstep(
              seg(rawP, 0.85, 0.94)
            ).toFixed(3);
          }

          if (portalDimRef.current) {
            const dim = window.innerWidth < 768 ? 0 : smoothstep(seg(rawP, 0.96, 1.0));
            portalDimRef.current.style.opacity = dim.toFixed(3);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [animateCaption, prefersReduced]);

  const activeProject = PROJECTS[activeArcIndex];
  const activeHero = HERO_STATES[prefersReduced ? 0 : heroStateIdx];
  const HeroBadgeIcon = activeHero.Icon;

  if (prefersReduced) {
    const ReducedIcon = HERO_STATES[0].Icon;
    return (
      <section
        id="story"
        className="w-full bg-[#FFFFFF] px-5 pb-20 pt-32 sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="mx-auto max-w-5xl text-center">
            <span className="inline-block whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B] max-sm:text-[9.5px] max-sm:tracking-[0.11em]">
              <span className="sm:hidden">MUMBAI &middot; BRAND, UI/UX &amp; STOREFRONTS</span>
              <span className="hidden sm:inline">
                MUMBAI &middot; BRAND SYSTEMS, UI/UX &amp; BESPOKE DIGITAL STOREFRONTS
              </span>
            </span>
            <h1 className="hero-headline-size mt-3 font-sans font-semibold tracking-[-0.04em] text-[#1D1D1F]">
              <span className="flex items-center justify-center gap-x-[0.22em] whitespace-nowrap leading-[1.06]">
                <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                  We build
                </span>
                <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                  {HERO_STATES[0].noun}
                </span>
              </span>
              <span className="mt-[0.02em] flex items-center justify-center gap-x-[0.22em] whitespace-nowrap leading-[1.06]">
                <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                  that
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-[0.94em] w-[0.94em] shrink-0 -rotate-[6deg] items-center justify-center overflow-hidden rounded-[0.22em] text-[#FFFFFF] shadow-[0_10px_24px_rgba(0,0,0,0.14)]"
                  style={{ backgroundColor: HERO_STATES[0].badgeBg }}
                >
                  <ReducedIcon className="h-[0.52em] w-[0.52em]" strokeWidth={2.2} />
                </span>
                <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                  {HERO_STATES[0].outcome}
                </span>
              </span>
            </h1>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-5">
              <button
                type="button"
                data-cursor="link"
                onClick={onOpenInquiry}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
              >
                <span>Book a call</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={onExploreWork}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F]"
              >
                Explore selected work
              </button>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {PROJECTS.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                data-cursor="open"
                onClick={(e) =>
                  onSelectProject(project, e.currentTarget.getBoundingClientRect())
                }
                className="group aspect-[3/4] w-full cursor-pointer text-left"
              >
                <CardPlate project={project} idx={idx} />
              </button>
            ))}
          </div>

          <div className="mt-6 flex justify-center">
            <Link
              href="/work"
              data-cursor="link"
              className="inline-flex items-center gap-1.5 border-b border-[#D2D2D7] pb-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6E6E73] transition-colors duration-200 hover:border-[#0071E3] hover:text-[#0071E3]"
            >
              <span>View full archive &amp; process</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          <div className="mt-20 border-y border-[#D2D2D7] py-16 text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#86868B]">
              THE PRACTICE
            </span>
            <h2 className="mt-4 font-serif text-[clamp(2.2rem,4.4vw,4.2rem)] leading-[1.06] text-[#1D1D1F]">
              <span className="text-[#86868B]">No packages. No presets.</span>
              <br />
              Only what your brand needs.
            </h2>
            <p className="mx-auto mt-4 max-w-xl font-sans text-[15px] tracking-[-0.015em] text-[#6E6E73]">
              Shopify OS 2.0 storefronts, Vercel B2B builds, identity systems,
              and post-launch growth.
            </p>
            <button
              type="button"
              data-cursor="link"
              onClick={onOpenInquiry}
              className="mt-7 inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#000000] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="story"
      ref={storyRef}
      className="relative h-[490vh] w-full bg-[#FFFFFF] max-lg:h-[420vh]"
    >
      {/* Sticky Viewport Stage (Hero Header lives INSIDE so scroll drives exit from pixel 1) */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#FFFFFF]">
        {/* Hero Header Overlay */}
        <div
          ref={heroOverlayRef}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full will-change-transform"
        >
          {/* Center Hero Typography Block */}
          <div
            ref={heroBlockRef}
            className="hero-block-pos absolute inset-x-0 flex flex-col items-center px-4 text-center sm:px-5"
          >
            <div className="overflow-hidden">
              <span className="hero-mask-enter inline-block whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B] max-sm:text-[9.5px] max-sm:tracking-[0.11em]">
                <span className="sm:hidden">MUMBAI &middot; BRAND, UI/UX &amp; STOREFRONTS</span>
                <span className="hidden sm:inline">
                  MUMBAI &middot; BRAND SYSTEMS, UI/UX &amp; BESPOKE DIGITAL STOREFRONTS
                </span>
              </span>
            </div>

            <div className="mt-3 overflow-visible pb-1">
              <h1
                className="hero-mask-enter hero-headline-size font-sans font-semibold tracking-[-0.04em] text-[#1D1D1F]"
                style={{ animationDelay: "0.08s" }}
              >
                <span className="flex items-center justify-center gap-x-[0.22em] whitespace-nowrap leading-[1.06]">
                  <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                    We build
                  </span>
                  <KineticWord word={activeHero.noun} delay={0} />
                </span>

                <span className="mt-[0.02em] flex items-center justify-center gap-x-[0.22em] whitespace-nowrap leading-[1.06]">
                  <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                    that
                  </span>
                  <PersistentHeroBadge
                    stateKey={activeHero.key}
                    badgeBg={activeHero.badgeBg}
                    Icon={HeroBadgeIcon}
                  />
                  <KineticWord word={activeHero.outcome} delay={0.07} />
                </span>
              </h1>
            </div>

            <div
              ref={heroCtaRef}
              className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-5"
              style={{ pointerEvents: "auto" }}
            >
              <button
                type="button"
                data-cursor="link"
                onClick={onOpenInquiry}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3] max-md:h-[42px] max-md:px-5 max-md:text-[13.5px]"
              >
                <span>Book a call</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={onExploreWork}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F] max-md:h-[42px] max-md:px-5 max-md:text-[13.5px]"
              >
                Explore selected work
              </button>
            </div>
          </div>

          {/* Compact-viewport scroll cue anchored at bottom */}
          <div className="hero-compact-only absolute inset-x-0 bottom-6 items-center justify-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#86868B] sm:bottom-8">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown className="h-3 w-3" strokeWidth={1.5} />
          </div>
        </div>
        {/* The 6 Physical Project Cards */}
        {PROJECTS.map((project, idx) => (
          <button
            key={project.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            data-cursor="open"
            aria-label={`Open case study for ${project.title}`}
            onPointerEnter={() => {
              hoverIdxRef.current = idx;
            }}
            onPointerLeave={() => {
              if (hoverIdxRef.current === idx) hoverIdxRef.current = -1;
            }}
            onClick={(e) => {
              onSelectProject(project, e.currentTarget.getBoundingClientRect());
            }}
            className="group absolute left-0 top-0 cursor-pointer will-change-transform focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3]"
            style={{ opacity: 0, transformOrigin: "50% 50%" }}
          >
            <CardPlate project={project} idx={idx} />
          </button>
        ))}

        {/* Phase 2: Practice Statement on #FFFFFF */}
        <div
          ref={practiceRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
          style={{ opacity: 0 }}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#86868B]">
            THE PRACTICE
          </span>

          <h2 className="mt-4 max-w-[18ch] font-serif text-[clamp(2.1rem,4.4vw,4.2rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#1D1D1F]">
            {PRACTICE_WORDS.map((word, idx) => (
              <span key={`${word.text}-${idx}`}>
                <span
                  ref={(el) => {
                    practiceWordRefs.current[idx] = el;
                  }}
                  className={`word-reveal ${
                    word.muted ? "text-[#86868B]" : "text-[#1D1D1F]"
                  }`}
                  style={{ opacity: 0 }}
                >
                  {word.text}
                </span>
                {word.breakAfter ? <br /> : " "}
              </span>
            ))}
          </h2>

          <div
            ref={practiceSubRef}
            className="mt-5 flex flex-col items-center"
            style={{ opacity: 0 }}
          >
            <p className="max-w-[42ch] font-sans text-[14px] leading-[1.55] tracking-[-0.015em] text-[#6E6E73] sm:max-w-[46ch] sm:text-[15px]">
              Shopify OS 2.0 storefronts, Vercel B2B builds, identity systems,
              and post-launch growth.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-y border-[#D2D2D7] px-4 py-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#6E6E73] sm:text-[10px]">
              <span>01 Brand Direction</span>
              <span aria-hidden="true">/</span>
              <span>02 UI &amp; UX</span>
              <span aria-hidden="true">/</span>
              <span>03 Web &amp; Search</span>
            </div>

            <button
              type="button"
              data-cursor="link"
              onClick={onOpenInquiry}
              className="mt-6 inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#000000] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3] sm:mt-7"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Phase 4: Mask-Slide Caption Stack beneath Sweeping Arc */}
        <div
          ref={captionWrapRef}
          className="pointer-events-none absolute inset-x-0 bottom-[10svh] z-30 flex flex-col items-center px-6 text-center xl:bottom-[8%]"
          style={{ opacity: 0 }}
        >
          <div className="overflow-hidden pb-0.5">
            <div
              ref={cap1Ref}
              className="font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.015em] text-[#1D1D1F] max-md:text-[24px]"
            >
              {activeProject.title}
            </div>
          </div>
          <div className="mt-1.5 overflow-hidden">
            <div
              ref={cap2Ref}
              className="font-mono text-[10.5px] uppercase leading-none tracking-[0.1em] text-[#6E6E73] max-md:text-[9.5px]"
            >
              {activeProject.sub}
            </div>
          </div>
          <div className="mt-2 overflow-hidden">
            <div
              ref={cap3Ref}
              className="font-mono text-[10px] uppercase leading-none tracking-[0.12em] text-[#86868B]"
            >
              {activeProject.index} / 06 &nbsp;&nbsp; CLICK ANY CARD TO INSPECT
            </div>
          </div>
          <Link
            ref={captionLinkRef}
            href="/work"
            data-cursor="link"
            style={{ pointerEvents: "none" }}
            className="mt-3 inline-flex items-center gap-1.5 border-b border-[#D2D2D7] pb-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#6E6E73] transition-colors duration-200 hover:border-[#0071E3] hover:text-[#0071E3]"
          >
            <span>View full archive &amp; process</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Phase 5: Center Clip-Path Portal Reveal (pure Black #000000) */}
        <div
          ref={portalRef}
          data-surface="dark"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between bg-[#000000] px-6 pb-12 pt-24 sm:px-10 lg:px-16 lg:pb-16 lg:pt-28"
          style={{ visibility: "hidden", clipPath: "inset(42% 40% 42% 40%)" }}
        >
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#2C2C2E]" />
          <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#2C2C2E]" />

          <div className="relative z-10">
            <p className="font-serif text-[clamp(2rem,8.5vw,3.6rem)] font-normal leading-[0.98] tracking-[-0.025em] text-[#FFFFFF] xl:text-[clamp(2.4rem,6vw,5.6rem)]">
              {PORTAL_TOP_WORDS.map((word, idx) => (
                <span key={`${word.text}-${idx}`}>
                  <span
                    ref={(el) => {
                      portalTopWordRefs.current[idx] = el;
                    }}
                    className={`word-reveal ${
                      word.muted ? "text-[#86868B]" : "text-[#FFFFFF]"
                    }`}
                    style={{ opacity: 0 }}
                  >
                    {word.text}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>

          <div
            ref={portalEmblemRef}
            className="relative z-10 flex flex-col items-center justify-center text-center"
            style={{ opacity: 0 }}
          >
            <span className="mb-3 border border-[#2C2C2E] bg-[#000000] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FFFFFF]">
              SERIF &amp; RULE / MUMBAI
            </span>
            <span
              ref={portalRuleRef}
              className="block h-16 w-px origin-top bg-[#2C2C2E] sm:h-24"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          <div className="relative z-10 self-end text-right">
            <p className="font-serif text-[clamp(2rem,8.5vw,3.6rem)] font-normal leading-[0.98] tracking-[-0.025em] text-[#FFFFFF] xl:text-[clamp(2.4rem,6vw,5.6rem)]">
              {PORTAL_BOT_WORDS.map((word, idx) => (
                <span key={`${word.text}-${idx}`}>
                  <span
                    ref={(el) => {
                      portalBotWordRefs.current[idx] = el;
                    }}
                    className={`word-reveal ${
                      word.muted ? "text-[#86868B]" : "text-[#FFFFFF]"
                    }`}
                    style={{ opacity: 0 }}
                  >
                    {word.text}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>

          <div
            ref={portalDimRef}
            className="pointer-events-none absolute inset-0 z-20 bg-[#F5F5F7]"
            style={{ opacity: 0 }}
          />
        </div>
      </div>
    </section>
  );
}
