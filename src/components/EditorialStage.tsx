"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { TransitionLink } from "@/components/PageTransition";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { PROJECTS, type Project } from "@/data/projects";
import { useSmoothScroll } from "@/components/SmoothScroll";
import PortalTrailLayer from "@/components/PortalTrailLayer";
import {
  PRELOADER_RING_DEG,
  PRELOADER_STAGGER_ORDER,
  markPreloaderPlayed,
  shouldRunInitialPreloader,
} from "@/lib/preloaderState";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface PreloaderState {
  active: boolean;
  navReady: boolean;
}

interface EditorialStageProps {
  onSelectProject: (project: Project, originRect: DOMRect) => void;
  onOpenInquiry: () => void;
  onExploreWork: () => void;
  onPreloaderStateChange?: (state: PreloaderState) => void;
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
const MORPH_END = 0.17;
export const SWEEP_START = 0.21;
const SWEEP_END = 0.75;
const PORTAL_START = 0.77;
const PORTAL_END = 0.9;
const PROJECT_COUNT = PROJECTS.length;
const LAST_INDEX = PROJECT_COUNT - 1;

// Visual slots -2..7 wrap PROJECTS circularly so both flanks stay populated from card 01 to card 06.
const VISUAL_SLOTS = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7] as const;

// 6 unique slots in exact left-to-right filmstrip order (wrapping PROJECTS 4, 5, 0, 1, 2, 3) for zero crossing paths.
const HERO_ARC_SLOTS = [-2, -1, 0, 1, 2, 3] as const;
const HERO_ARC_INDEX_BY_SLOT = new Map<number, number>(
  HERO_ARC_SLOTS.map((slot, idx) => [slot, idx])
);

const DEG_TO_RAD = Math.PI / 180;

function wrapIndex(slot: number): number {
  return ((slot % PROJECT_COUNT) + PROJECT_COUNT) % PROJECT_COUNT;
}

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

interface FilmstripMetrics {
  W: number;
  Hh: number;
  isMobile: boolean;
  isPortraitTablet: boolean;
  isCompact: boolean;
  navH: number;
  cardW: number;
  cardH: number;
  gap: number;
  galleryCenterY: number;
}

function getFilmstripMetrics(W: number, Hh: number): FilmstripMetrics {
  const isMobile = W < 640;
  const isPortraitTablet = W >= 640 && W <= 1120 && Hh > W;
  const isCompact = isMobile || isPortraitTablet;
  const isTablet = W >= 640 && W < 1024;
  const navH = W < 768 ? 64 : 72;
  const gap = isMobile ? 12 : isTablet ? 16 : 20;

  let cardW: number;
  if (isMobile) {
    cardW = W * 0.86;
  } else if (isTablet) {
    cardW = clamp(W * 0.56, 360, 460);
  } else {
    cardW = clamp(W * 0.31, 340, 480);
  }

  let cardH = (cardW * 9) / 16;
  const maxH = Hh * (isMobile ? 0.3 : 0.37);
  if (cardH > maxH) {
    cardH = maxH;
    cardW = (cardH * 16) / 9;
  }

  const galleryCenterY = Hh * (isMobile ? 0.4 : 0.47);

  return {
    W,
    Hh,
    isMobile,
    isPortraitTablet,
    isCompact,
    navH,
    cardW,
    cardH,
    gap,
    galleryCenterY,
  };
}

interface HeroArcPose {
  x: number;
  y: number;
  rot: number;
}

interface HeroArcLayout {
  preCenterX: number;
  preCenterY: number;
  preW: number;
  preRx: number;
  preRy: number;
  arcW: number;
  arcH: number;
  poses: HeroArcPose[];
}

function getHeroArcLayout(
  W: number,
  Hh: number,
  heroW: number,
  heroH: number,
  heroBottom: number,
  isMobile: boolean,
  isPortraitTablet: boolean
): HeroArcLayout {
  const preCenterX = W / 2;
  const preCenterY = Hh / 2;

  const preW = isMobile
    ? clamp(W * 0.21, 74, 96)
    : clamp(W * 0.095, 108, 144);
  const preRx = isMobile
    ? W * 0.34
    : clamp(Math.min(W, Hh) * 0.34, 195, 315);
  const preRy = isMobile
    ? clamp(Hh * 0.27, 155, 235)
    : clamp(Math.min(W, Hh) * 0.34, 175, 290);

  let arcW: number;
  let arcH: number;
  let poses: HeroArcPose[];

  if (isMobile) {
    const navH = 64;
    const heroCenterY = navH + (Hh - navH) / 2;
    const resolvedHeroH = heroH > 0 ? heroH : 220;
    const heroTop = heroCenterY - resolvedHeroH / 2;
    const heroBot = heroCenterY + resolvedHeroH / 2;
    const upperSpace = Math.max(120, heroTop - navH);

    arcW = clamp(Math.min(W * 0.3, (upperSpace * 0.42 * 16) / 9), 94, 140);
    arcH = (arcW * 9) / 16;

    const clearance = upperSpace < 220 ? 16 : 20;
    const upBandTop = navH + 10 + arcH * 0.56;
    const upBandBot = Math.max(
      upBandTop + 16,
      heroTop - clearance - arcH * 0.64
    );
    const topCenterY = lerp(upBandTop, upBandBot, upperSpace < 220 ? 0.12 : 0.22);
    const upperSideY = lerp(upBandTop, upBandBot, upperSpace < 220 ? 0.92 : 0.88);

    const lowBandTop = heroBot + clearance + arcH * 0.64;
    const lowBandBot = Math.max(lowBandTop + 16, Hh - 14 - arcH * 0.56);
    const lowerSideY = lerp(
      lowBandTop,
      lowBandBot,
      upperSpace < 220 ? 0.08 : 0.12
    );
    const botCenterY = lerp(
      lowBandTop,
      lowBandBot,
      upperSpace < 220 ? 0.88 : 0.78
    );

    const sideX = W * (W < 400 ? 0.18 : 0.19);
    poses = [
      { x: sideX, y: upperSideY, rot: -12 },
      { x: sideX, y: lowerSideY, rot: 11 },
      { x: W / 2, y: topCenterY, rot: -2 },
      { x: W - sideX, y: upperSideY, rot: 12 },
      { x: W - sideX, y: lowerSideY, rot: -11 },
      { x: W / 2, y: botCenterY, rot: 2 },
    ];
  } else if (isPortraitTablet) {
    arcW = clamp(W * 0.28, 175, 228);
    arcH = (arcW * 9) / 16;
    const topArcY = Math.max(heroBottom + arcH * 0.65 + 38, Hh * 0.58);
    const midArcY = Math.max(topArcY + arcH * 1.05, Hh * 0.76);
    const botArcY = Math.max(midArcY + arcH * 0.95, Hh * 0.9);
    poses = [
      { x: W * 0.11, y: topArcY, rot: -15 },
      { x: W * 0.25, y: midArcY, rot: -9 },
      { x: W * 0.37, y: botArcY, rot: -4 },
      { x: W * 0.63, y: botArcY, rot: 4 },
      { x: W * 0.75, y: midArcY, rot: 9 },
      { x: W * 0.89, y: topArcY, rot: 15 },
    ];
  } else {
    arcW = clamp(W * 0.205, 220, 305);
    arcH = (arcW * 9) / 16;
    if (arcH > Hh * 0.22) {
      arcH = Hh * 0.22;
      arcW = (arcH * 16) / 9;
    }
    const sideHalfSpan = Math.min(
      Math.max(W * 0.435, heroW / 2 + arcW * 0.56 + 34),
      W * 0.455
    );
    const midY = Math.max(Hh * 0.51, 72 + arcH * 0.72 + 24);
    const lowY = Math.max(heroBottom + arcH * 0.62 + 34, Hh * 0.8);
    const botY = Math.max(heroBottom + arcH * 0.56 + 88, Hh * 0.92);
    poses = [
      { x: W / 2 - sideHalfSpan, y: midY + 8, rot: -17 },
      { x: W * 0.205, y: lowY, rot: -11 },
      { x: W * 0.382, y: botY, rot: -5 },
      { x: W * 0.618, y: botY, rot: 5 },
      { x: W * 0.795, y: lowY, rot: 11 },
      { x: W / 2 + sideHalfSpan, y: midY - 6, rot: 17 },
    ];
  }

  return {
    preCenterX,
    preCenterY,
    preW,
    preRx,
    preRy,
    arcW,
    arcH,
    poses,
  };
}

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

function FilmstripPlate({
  project,
  isPreloader = false,
}: {
  project: Project;
  isPreloader?: boolean;
}) {
  return (
    <div
      className={`relative aspect-video h-full w-full overflow-hidden rounded-[6px] border transition-colors duration-300 ${
        isPreloader
          ? "border-transparent bg-[#000000]"
          : "border-[#D2D2D7] bg-[#F5F5F7] group-hover:border-[#0071E3]"
      }`}
    >
      {project.image ? (
        <img
          src={project.image}
          alt={project.title}
          draggable={false}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div
          className={`relative h-full w-full p-2.5 text-[#FFFFFF] transition-colors duration-300 sm:p-3.5 ${
            isPreloader ? "bg-[#141416]" : "bg-[#1D1D1F]"
          }`}
        >
          <div
            className={`flex h-full w-full flex-col justify-between border p-2.5 transition-colors duration-300 sm:p-3.5 ${
              isPreloader ? "border-transparent" : "border-[#3A3A3C]"
            }`}
          >
            <div className="flex items-center justify-end gap-2 font-mono text-[12px]">
              <span className="font-sans text-[#86868B]">
                {project.shortPlatform}
              </span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-2 text-center">
              <span
                className={`mb-2 block h-px w-7 transition-colors duration-300 ${
                  isPreloader ? "bg-transparent" : "bg-[#3A3A3C]"
                }`}
              />
              <span className="font-serif text-[clamp(1.35rem,2.3vw,2.15rem)] font-normal leading-[1] tracking-[-0.02em] text-[#FFFFFF]">
                {project.title}
              </span>
              <span
                className={`mt-2 block h-px w-7 transition-colors duration-300 ${
                  isPreloader ? "bg-transparent" : "bg-[#3A3A3C]"
                }`}
              />
            </div>

            <div className="flex items-center justify-between font-sans text-[12px] text-[#86868B]">
              <span className="font-mono tabular-nums">{project.year}</span>
              <span>Case study</span>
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
  onPreloaderStateChange,
  prefersReduced,
}: EditorialStageProps) {
  const { scrollTo } = useSmoothScroll();
  const [initialPreloader] = useState(() => shouldRunInitialPreloader());
  const [preloaderActive, setPreloaderActive] = useState(initialPreloader);

  const storyRef = useRef<HTMLElement | null>(null);
  const preloaderBgRef = useRef<HTMLDivElement | null>(null);
  const preloaderCenterRef = useRef<HTMLDivElement | null>(null);
  const preloaderBarRef = useRef<HTMLSpanElement | null>(null);

  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const heroBlockRef = useRef<HTMLDivElement | null>(null);
  const heroCtaRef = useRef<HTMLDivElement | null>(null);
  const heroBoundsRef = useRef<{ width: number; height: number; bottom: number }>({
    width: 0,
    height: 0,
    bottom: 0,
  });

  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const galleryTopRef = useRef<HTMLDivElement | null>(null);
  const captionWrapRef = useRef<HTMLDivElement | null>(null);
  const captionActionsWrapRef = useRef<HTMLDivElement | null>(null);
  const galleryBottomRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);

  const portalWrapRef = useRef<HTMLDivElement | null>(null);
  const portalBoxRef = useRef<HTMLDivElement | null>(null);
  const portalCrossVRef = useRef<HTMLSpanElement | null>(null);
  const portalCrossHRef = useRef<HTMLSpanElement | null>(null);
  const portalStampRef = useRef<HTMLDivElement | null>(null);
  const portalTopTextRef = useRef<HTMLDivElement | null>(null);
  const portalBottomTextRef = useRef<HTMLDivElement | null>(null);
  const portalDarkActiveRef = useRef(false);
  const portalInteractiveRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [heroStateIdx, setHeroStateIdx] = useState(0);
  const [portalInteractive, setPortalInteractive] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [heroEnterDir, setHeroEnterDir] = useState<"bottom" | "top">("bottom");

  const hoverSlotRef = useRef(-1);
  const activeIdxRef = useRef(0);
  const stepTargetIdxRef = useRef(0);
  const stepCooldownUntilRef = useRef(0);
  const activeFloatRef = useRef(0);
  const rawPRef = useRef(0);
  const heroVisibleRef = useRef(true);
  const heroRevealedRef = useRef(false);
  const heroPassedAboveRef = useRef(false);
  const preloaderActiveRef = useRef(initialPreloader);
  const onPreloaderChangeRef = useRef(onPreloaderStateChange);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    onPreloaderChangeRef.current = onPreloaderStateChange;
  }, [onPreloaderStateChange]);

  const scrollToCard = useCallback(
    (index: number) => {
      const clampedIdx = clamp(index, 0, LAST_INDEX);
      stepTargetIdxRef.current = clampedIdx;
      const storyEl = storyRef.current;
      if (!storyEl) return;
      const span = Math.max(1, storyEl.offsetHeight - window.innerHeight);
      const targetP =
        SWEEP_START + (clampedIdx / LAST_INDEX) * (SWEEP_END - SWEEP_START);
      scrollTo(storyEl.offsetTop + span * targetP, 0, 0.95, "inOutCubic");
    },
    [scrollTo]
  );

  useEffect(() => {
    if (prefersReduced) {
      markPreloaderPlayed();
      preloaderActiveRef.current = false;
      setPreloaderActive(false);
      setHeroStateIdx(0);
      onPreloaderChangeRef.current?.({ active: false, navReady: true });
      return;
    }
    const id = window.setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        heroVisibleRef.current &&
        !preloaderActiveRef.current
      ) {
        setHeroStateIdx((prev) => (prev + 1) % HERO_STATES.length);
      }
    }, 3800);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const measureHeroBounds = useCallback(() => {
    const el = heroBlockRef.current;
    if (!el) return;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const bottom = el.offsetTop + height;
    if (width > 0 && height > 0) {
      heroBoundsRef.current = { width, height, bottom };
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    measureHeroBounds();
  }, [measureHeroBounds, prefersReduced]);

  useEffect(() => {
    const el = heroBlockRef.current;
    if (!el) return;

    const handleResize = () => measureHeroBounds();
    window.addEventListener("resize", handleResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => measureHeroBounds());
      ro.observe(el);
    }

    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measureHeroBounds();
      });
    }

    return () => {
      active = false;
      window.removeEventListener("resize", handleResize);
      ro?.disconnect();
    };
  }, [measureHeroBounds]);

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

    const skipPreloader =
      !shouldRunInitialPreloader() ||
      initRawP > 0.02 ||
      Boolean(window.location.hash);

    let preloaderDone = skipPreloader;
    let phase: "loading" | "handoff" | "done" = skipPreloader
      ? "done"
      : "loading";
    let navNotified = skipPreloader;
    let loadElapsed = 0;
    let loadP = skipPreloader ? 1 : 0;
    let handoffT = skipPreloader ? 1 : 0;
    let loadedCount = 0;

    const imageUrls = PROJECTS.map((p) => p.image).filter(
      (url): url is string => Boolean(url)
    );
    const totalImages = imageUrls.length;
    const preloadedImages: HTMLImageElement[] = [];

    let heroRevealTimer: number | null = null;
    heroRevealedRef.current = false;
    heroPassedAboveRef.current = initRawP >= 0.12;

    if (skipPreloader) {
      markPreloaderPlayed();
      preloaderActiveRef.current = false;
      setPreloaderActive(false);
      onPreloaderChangeRef.current?.({ active: false, navReady: true });
      if (initRawP <= 0.02) {
        setHeroEnterDir("bottom");
        setHeroRevealed(false);
        heroRevealTimer = window.setTimeout(() => {
          heroRevealTimer = null;
          if (!heroRevealedRef.current) {
            heroRevealedRef.current = true;
            setHeroEnterDir("bottom");
            setHeroRevealed(true);
          }
        }, 180);
      } else {
        setHeroEnterDir("top");
        setHeroRevealed(false);
      }
    } else {
      setHeroEnterDir("bottom");
      setHeroRevealed(false);
      preloaderActiveRef.current = true;
      setPreloaderActive(true);
      onPreloaderChangeRef.current?.({ active: true, navReady: false });

      if (totalImages > 0) {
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
      }
    }

    let trackFloat = seg(initRawP, SWEEP_START, SWEEP_END) * LAST_INDEX;
    const hoverPulls = new Float32Array(VISUAL_SLOTS.length);
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetY = window.scrollY;
      const metrics = getFilmstripMetrics(
        window.innerWidth,
        window.innerHeight
      );
      const {
        W,
        Hh,
        isMobile,
        isPortraitTablet,
        navH,
        cardW,
        cardH,
        gap,
        galleryCenterY,
      } = metrics;

      const fallbackHeroW = isMobile ? Math.min(340, W - 24) : 560;
      const fallbackHeroH = isMobile ? 220 : 250;
      const fallbackHeroBottom = isMobile ? Hh * 0.65 : Hh * 0.5;
      const heroW =
        heroBoundsRef.current.width > 0
          ? heroBoundsRef.current.width
          : fallbackHeroW;
      const heroH =
        heroBoundsRef.current.height > 0
          ? heroBoundsRef.current.height
          : fallbackHeroH;
      const heroBottom =
        heroBoundsRef.current.bottom > 0
          ? heroBoundsRef.current.bottom
          : fallbackHeroBottom;

      const arc = getHeroArcLayout(
        W,
        Hh,
        heroW,
        heroH,
        heroBottom,
        isMobile,
        isPortraitTablet
      );

      const isTouchLike = isMobile || W < 1024 || coarsePointer;

      if (!preloaderDone) {
        sy = 0;
      } else {
        sy = damp(sy, targetY, isTouchLike ? 15 : 12, dt);
        if (Math.abs(targetY - sy) < 0.25) sy = targetY;
      }

      const rect = storyEl.getBoundingClientRect();
      const storyTop = rect.top + targetY;
      const storySpan = Math.max(1, storyEl.offsetHeight - Hh);
      const rawP = preloaderDone ? clamp((sy - storyTop) / storySpan, 0, 1) : 0;
      rawPRef.current = rawP;
      heroVisibleRef.current = preloaderDone && rawP <= 0.08;

      // Advance preloader state machine
      if (phase === "loading") {
        loadElapsed += dt;
        const allLoaded = totalImages === 0 || loadedCount >= totalImages;
        const minTimeProgress = clamp(loadElapsed / 1.55, 0, 1);
        const imgProgress =
          totalImages === 0 ? 1 : loadedCount / Math.max(1, totalImages);
        const targetLoadP =
          loadElapsed >= 2.25
            ? 1
            : Math.min(minTimeProgress, allLoaded ? 1 : 0.35 + 0.6 * imgProgress);
        loadP = damp(loadP, targetLoadP, 7.5, dt);
        if (targetLoadP >= 1 && loadP > 0.992) {
          loadP = 1;
          phase = "handoff";
        }
      } else if (phase === "handoff") {
        handoffT = clamp(handoffT + dt / 0.95, 0, 1);
        if (handoffT >= 0.36 && !heroRevealedRef.current) {
          heroRevealedRef.current = true;
          setHeroEnterDir("bottom");
          setHeroRevealed(true);
        }
        if (!navNotified && handoffT >= 0.4) {
          navNotified = true;
          onPreloaderChangeRef.current?.({ active: true, navReady: true });
        }
        if (handoffT >= 1) {
          phase = "done";
          preloaderDone = true;
          markPreloaderPlayed();
          preloaderActiveRef.current = false;
          setPreloaderActive(false);
          onPreloaderChangeRef.current?.({ active: false, navReady: true });
        }
      }

      if (preloaderDone) {
        if (rawP >= 0.12 && !heroPassedAboveRef.current) {
          heroPassedAboveRef.current = true;
          if (heroRevealedRef.current) {
            heroRevealedRef.current = false;
            setHeroEnterDir("top");
            setHeroRevealed(false);
          }
        } else if (rawP < 0.095 && heroPassedAboveRef.current) {
          heroPassedAboveRef.current = false;
          if (!heroRevealedRef.current) {
            heroRevealedRef.current = true;
            setHeroEnterDir("top");
            setHeroRevealed(true);
          }
        }
      }

      const hEase = phase === "loading" ? 0 : easeInOutCubic(handoffT);
      const lockupAlpha =
        phase === "done" ? 0 : 1 - smoothstep(seg(handoffT, 0.0, 0.36));
      const bgAlpha =
        phase === "done" ? 0 : 1 - smoothstep(seg(handoffT, 0.18, 0.72));

      // Preloader Backdrop & Center Lockup
      if (preloaderBgRef.current) {
        if (bgAlpha <= 0.002) {
          preloaderBgRef.current.style.opacity = "0";
          preloaderBgRef.current.style.visibility = "hidden";
          preloaderBgRef.current.style.pointerEvents = "none";
        } else {
          preloaderBgRef.current.style.opacity = bgAlpha.toFixed(3);
          preloaderBgRef.current.style.visibility = "visible";
          preloaderBgRef.current.style.pointerEvents =
            phase === "done" ? "none" : "auto";
        }
      }
      if (preloaderCenterRef.current) {
        if (lockupAlpha <= 0.002) {
          preloaderCenterRef.current.style.opacity = "0";
          preloaderCenterRef.current.style.visibility = "hidden";
        } else {
          preloaderCenterRef.current.style.opacity = lockupAlpha.toFixed(3);
          preloaderCenterRef.current.style.visibility = "visible";
          preloaderCenterRef.current.style.transform = `translate3d(0, ${(
            (1 - lockupAlpha) *
            -12
          ).toFixed(1)}px, 0)`;
        }
      }
      if (preloaderBarRef.current) {
        preloaderBarRef.current.style.transform = `scaleX(${loadP.toFixed(4)})`;
      }

      // Hero Overlay (remains visibility: visible & scale(1) so KineticWord measures accurately)
      const heroExit = smoothstep(seg(rawP, 0.02, 0.11));
      const heroAlpha = phase === "loading" ? 0 : 1 - heroExit;
      const heroLiftY = -heroExit * 34;

      if (heroBlockRef.current) {
        heroBlockRef.current.style.opacity = heroAlpha.toFixed(3);
        if (isMobile) {
          const mobileHeroCenterY = navH + (Hh - navH) / 2;
          heroBlockRef.current.style.top = `${mobileHeroCenterY.toFixed(1)}px`;
          heroBlockRef.current.style.transform = `translate3d(0, calc(-50% + ${heroLiftY.toFixed(
            1
          )}px), 0)`;
        } else {
          heroBlockRef.current.style.top = "";
          heroBlockRef.current.style.transform = `translate3d(0, ${heroLiftY.toFixed(
            1
          )}px, 0)`;
        }
      }
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.visibility =
          heroExit >= 0.999 ? "hidden" : "visible";
      }
      if (heroCtaRef.current) {
        heroCtaRef.current.style.pointerEvents =
          preloaderDone && rawP < 0.05 ? "auto" : "none";
      }

      const preDriftRad =
        phase === "loading" ? (loadP - 1) * 0.48 : (1 - hEase) * 0.0;

      // Filmstrip horizontal sweep (SWEEP_START -> SWEEP_END) with silky linear tracking
      const targetFloat = seg(rawP, SWEEP_START, SWEEP_END) * LAST_INDEX;
      trackFloat = damp(trackFloat, targetFloat, isTouchLike ? 14 : 11, dt);
      if (Math.abs(targetFloat - trackFloat) < 0.0004) {
        trackFloat = targetFloat;
      }
      activeFloatRef.current = trackFloat;

      const nearestIdx = clamp(Math.round(trackFloat), 0, LAST_INDEX);
      if (nearestIdx !== activeIdxRef.current) {
        activeIdxRef.current = nearestIdx;
        setActiveIndex(nearestIdx);
        if (now >= stepCooldownUntilRef.current) {
          stepTargetIdxRef.current = nearestIdx;
        }
      }

      const morphT = easeInOutCubic(seg(rawP, 0.0, MORPH_END));
      const stepX = cardW + gap;
      const inHeroHalo = preloaderDone && rawP < 0.08;

      // Obsidian Portal expansion (PORTAL_START -> PORTAL_END)
      const pPortal = easeInOutCubic(seg(rawP, PORTAL_START, PORTAL_END));
      const portalFadeIn = smoothstep(seg(rawP, PORTAL_START, 0.83));
      const centerCardFadeOut = smoothstep(seg(rawP, 0.77, 0.85));
      const flanksFadeOut = smoothstep(seg(rawP, PORTAL_START, 0.83));

      const preScale = arc.preW / cardW;
      const arcScale = arc.arcW / cardW;

      for (let s = 0; s < VISUAL_SLOTS.length; s++) {
        const el = slotRefs.current[s];
        if (!el) continue;

        const slot = VISUAL_SLOTS[s];
        const arcIdx = HERO_ARC_INDEX_BY_SLOT.get(slot);
        const wantsHover =
          preloaderDone && rawP < 0.75 && hoverSlotRef.current === s ? 1 : 0;
        hoverPulls[s] = damp(hoverPulls[s], wantsHover, 12, dt);
        const hp = hoverPulls[s];

        const d = Math.abs(slot - trackFloat);
        const eased = smoothstep(clamp(d / 0.85, 0, 1));

        let filmX = W / 2 + (slot - trackFloat) * stepX;
        let filmY = galleryCenterY;
        const filmBaseScale = lerp(1, 0.985, eased);
        const filmBaseGray = eased * 100;
        const filmBaseOpacity = lerp(1, 0.85, eased);

        let xCenter = filmX;
        let yCenter = filmY;
        let cardScale = filmBaseScale;
        let cardRot = 0;
        let gray = lerp(filmBaseGray, 0, hp);
        let opacity = lerp(filmBaseOpacity, Math.max(filmBaseOpacity, 0.96), hp);
        let zIndex = d < 0.35 ? 25 : 20 - Math.round(d);
        let shadow =
          d < 0.35 && rawP <= PORTAL_START && morphT > 0.8
            ? "0 24px 60px rgba(0, 0, 0, 0.11)"
            : "none";
        let pointerEvents: "auto" | "none" = rawP < 0.75 ? "auto" : "none";

        if (arcIdx !== undefined) {
          const rad = PRELOADER_RING_DEG[arcIdx] * DEG_TO_RAD + preDriftRad;
          const preX = arc.preCenterX + arc.preRx * Math.cos(rad);
          const preY = arc.preCenterY + arc.preRy * Math.sin(rad);
          const pose = arc.poses[arcIdx];

          const curArcX = lerp(preX, pose.x, hEase);
          const curArcY = lerp(preY, pose.y, hEase);
          const curArcScale = lerp(preScale, arcScale, hEase);
          const curArcRot = lerp(0, pose.rot, hEase);

          // Preloader staggered frame entrance
          let preEnterScale = 1;
          let preEnterAlpha = 1;
          if (phase === "loading") {
            const staggerPos = PRELOADER_STAGGER_ORDER[arcIdx] ?? arcIdx;
            const tIn = seg(
              loadElapsed,
              0.06 + staggerPos * 0.065,
              0.4 + staggerPos * 0.065
            );
            const eIn = easeOutQuart(tIn);
            preEnterScale = lerp(0.72, 1, eIn);
            preEnterAlpha = smoothstep(tIn);
          }

          xCenter = lerp(curArcX, filmX, morphT);
          yCenter = lerp(curArcY, filmY, morphT);
          cardScale = lerp(curArcScale * preEnterScale, filmBaseScale, morphT);
          cardRot = lerp(curArcRot, 0, morphT);

          // Subtle resting shadow on Hero U-arc cards matching design.md
          if (phase === "done" && morphT < 0.85) {
            shadow = "0 18px 40px rgba(0, 0, 0, 0.10)";
          }

          // Hover lift & partial un-tilt during Hero Sweeping U-Arc
          if (hp > 0.005 && morphT < 0.55) {
            const haloWeight = 1 - morphT / 0.55;
            yCenter -= 18 * hp * haloWeight;
            cardRot *= lerp(1, 0.5, hp * haloWeight);
            cardScale *= lerp(1, 1.06, hp * haloWeight);
            if (hp > 0.15) zIndex = 35;
            shadow =
              haloWeight > 0.25
                ? "0 24px 48px rgba(0, 0, 0, 0.16)"
                : shadow;
          }

          const heroGray = lerp(100, 0, hp);
          const filmGray = lerp(filmBaseGray, 0, hp);
          gray = lerp(heroGray, filmGray, morphT);
          const targetFilmOpacity = lerp(
            filmBaseOpacity,
            Math.max(filmBaseOpacity, 0.96),
            hp
          );
          opacity = lerp(preEnterAlpha, targetFilmOpacity, morphT);

          if (!preloaderDone) {
            pointerEvents = "none";
          } else if (inHeroHalo) {
            pointerEvents = "auto";
          }
          if (phase !== "done") {
            zIndex = 22 + arcIdx;
          } else if (morphT < 0.25 && hp > 0.15) {
            zIndex = 35;
          } else if (morphT < 0.55) {
            zIndex = 18 + (arcIdx === 2 || arcIdx === 3 ? 2 : arcIdx === 1 || arcIdx === 4 ? 1 : 0);
          }
        } else {
          // Trailing filmstrip slots (4, 5, 6, 7) stay hidden until morph passes 0.45
          const trailIn = smoothstep(seg(morphT, 0.45, 1.0));
          opacity =
            lerp(filmBaseOpacity, Math.max(filmBaseOpacity, 0.96), hp) * trailIn;
          if (!preloaderDone || trailIn < 0.5) {
            pointerEvents = "none";
          }
        }

        if (rawP > PORTAL_START) {
          if (slot === LAST_INDEX) {
            yCenter = lerp(galleryCenterY, Hh / 2, pPortal);
            cardScale *= lerp(1, 1.18, pPortal);
            opacity *= 1 - centerCardFadeOut;
          } else {
            const dir = Math.sign(slot - trackFloat) || -1;
            xCenter += dir * W * 0.28 * pPortal;
            cardScale *= lerp(1, 0.9, pPortal);
            opacity *= 1 - flanksFadeOut;
          }
          pointerEvents = "none";
        }

        const xFinal = xCenter - cardW / 2;
        const yFinal = yCenter - cardH / 2;

        el.style.width = `${cardW.toFixed(1)}px`;
        el.style.height = `${cardH.toFixed(1)}px`;
        el.style.transform = `translate3d(${xFinal.toFixed(1)}px, ${yFinal.toFixed(
          1
        )}px, 0) rotate(${cardRot.toFixed(2)}deg) scale(${cardScale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter =
          gray > 0.5 ? `grayscale(${gray.toFixed(1)}%)` : "none";
        el.style.boxShadow = shadow;
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = pointerEvents;
      }

      // Gallery chrome fades in only after the U-arc morph lands flat (MORPH_END -> SWEEP_START)
      const chromeIn = smoothstep(seg(rawP, MORPH_END, SWEEP_START));
      const chromeOut = smoothstep(seg(rawP, SWEEP_END, 0.8));
      const chromeAlpha = preloaderDone ? chromeIn * (1 - chromeOut) : 0;

      // Sync caption strictly to centered slide so incoming text dissolves smoothly across the glide
      const slideDist = Math.abs(trackFloat - activeIdxRef.current);
      const slideFocus = 1 - smoothstep(seg(slideDist, 0.12, 0.46));
      const captionAlpha = chromeAlpha * slideFocus;

      if (galleryTopRef.current) {
        galleryTopRef.current.style.opacity = chromeAlpha.toFixed(3);
        galleryTopRef.current.style.transform = `translate3d(0, ${(
          (1 - chromeIn) * 8 -
          chromeOut * 8
        ).toFixed(1)}px, 0)`;
        galleryTopRef.current.style.pointerEvents =
          chromeAlpha > 0.5 ? "auto" : "none";
      }

      if (captionWrapRef.current) {
        const capTop = galleryCenterY + cardH / 2 + (isMobile ? 22 : 28);
        captionWrapRef.current.style.top = `${capTop.toFixed(1)}px`;
        captionWrapRef.current.style.opacity = captionAlpha.toFixed(3);
        captionWrapRef.current.style.transform = `translate3d(0, ${(
          (1 - chromeIn) * 14 +
          (1 - slideFocus) * 10 +
          chromeOut * 10
        ).toFixed(1)}px, 0)`;
      }
      if (captionActionsWrapRef.current) {
        captionActionsWrapRef.current.style.pointerEvents =
          captionAlpha > 0.5 ? "auto" : "none";
      }

      if (galleryBottomRef.current) {
        galleryBottomRef.current.style.opacity = chromeAlpha.toFixed(3);
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(
          trackFloat / LAST_INDEX
        ).toFixed(4)})`;
      }

      // Obsidian portal geometry & interior choreography
      const boxW = lerp(cardW, W, pPortal);
      const boxH = lerp(cardH, Hh, pPortal);
      const boxX = lerp(W / 2 - cardW / 2, 0, pPortal);
      const boxY = lerp(galleryCenterY - cardH / 2, 0, pPortal);
      const boxRadius = lerp(6, 0, pPortal);

      const isPortalInteractive = rawP >= 0.86 && portalFadeIn > 0.85;
      if (isPortalInteractive !== portalInteractiveRef.current) {
        portalInteractiveRef.current = isPortalInteractive;
        setPortalInteractive(isPortalInteractive);
      }

      if (portalWrapRef.current) {
        if (rawP <= PORTAL_START + 0.0005) {
          portalWrapRef.current.style.opacity = "0";
          portalWrapRef.current.style.visibility = "hidden";
          portalWrapRef.current.style.pointerEvents = "none";
        } else {
          portalWrapRef.current.style.opacity = "1";
          portalWrapRef.current.style.visibility = "visible";
          portalWrapRef.current.style.pointerEvents = isPortalInteractive
            ? "auto"
            : "none";
        }
      }

      if (portalBoxRef.current) {
        portalBoxRef.current.style.width = `${boxW.toFixed(1)}px`;
        portalBoxRef.current.style.height = `${boxH.toFixed(1)}px`;
        portalBoxRef.current.style.transform = `translate3d(${boxX.toFixed(
          1
        )}px, ${boxY.toFixed(1)}px, 0)`;
        portalBoxRef.current.style.borderRadius = `${boxRadius.toFixed(2)}px`;
        portalBoxRef.current.style.opacity = portalFadeIn.toFixed(3);
        portalBoxRef.current.style.borderColor =
          pPortal > 0.96 ? "rgba(44, 44, 46, 0)" : "rgba(44, 44, 46, 1)";
      }

      const crossP = smoothstep(seg(rawP, 0.85, 0.92));
      if (portalCrossVRef.current) {
        portalCrossVRef.current.style.opacity = crossP.toFixed(3);
        portalCrossVRef.current.style.transform = `translate3d(-50%, 0, 0) scaleY(${crossP.toFixed(
          4
        )})`;
      }
      if (portalCrossHRef.current) {
        portalCrossHRef.current.style.opacity = crossP.toFixed(3);
        portalCrossHRef.current.style.transform = `translate3d(0, -50%, 0) scaleX(${crossP.toFixed(
          4
        )})`;
      }

      const stampP = smoothstep(seg(rawP, 0.86, 0.92));
      if (portalStampRef.current) {
        portalStampRef.current.style.opacity = stampP.toFixed(3);
        portalStampRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${lerp(
          0.94,
          1,
          stampP
        ).toFixed(4)})`;
      }

      const topTextP = smoothstep(seg(rawP, 0.87, 0.94));
      if (portalTopTextRef.current) {
        portalTopTextRef.current.style.opacity = topTextP.toFixed(3);
        portalTopTextRef.current.style.transform = `translate3d(0, ${lerp(
          18,
          0,
          topTextP
        ).toFixed(1)}px, 0)`;
      }

      const bottomTextP = smoothstep(seg(rawP, 0.89, 0.96));
      if (portalBottomTextRef.current) {
        portalBottomTextRef.current.style.opacity = bottomTextP.toFixed(3);
        portalBottomTextRef.current.style.transform = `translate3d(0, ${lerp(
          18,
          0,
          bottomTextP
        ).toFixed(1)}px, 0)`;
      }

      // Navbar dark surface sync on edge transitions
      const isPortalDark = rawP >= 0.84 && boxY <= navH && portalFadeIn > 0.75;
      if (isPortalDark !== portalDarkActiveRef.current) {
        portalDarkActiveRef.current = isPortalDark;
        if (isPortalDark) {
          storyEl.setAttribute("data-theme", "dark");
        } else {
          storyEl.removeAttribute("data-theme");
        }
        window.dispatchEvent(new Event("serif-surface-sync"));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (heroRevealTimer !== null) {
        window.clearTimeout(heroRevealTimer);
      }
      window.cancelAnimationFrame(rafId);
      preloadedImages.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      storyEl.removeAttribute("data-theme");
      if (portalDarkActiveRef.current) {
        portalDarkActiveRef.current = false;
        window.dispatchEvent(new Event("serif-surface-sync"));
      }
      if (portalInteractiveRef.current) {
        portalInteractiveRef.current = false;
        setPortalInteractive(false);
      }
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;
    const storyEl = storyRef.current;
    if (!storyEl) return;

    let lastWheelTime = 0;
    let inertiaLocked = false;
    let lastStepDir = 0;
    let minAbsDeltaSinceStep = Infinity;
    let wheelAccum = 0;
    let accumDir = 0;
    let idleSnapTimer: number | null = null;

    const getLiveProgress = () => {
      const rect = storyEl.getBoundingClientRect();
      const storyTop = rect.top + window.scrollY;
      const span = Math.max(1, storyEl.offsetHeight - window.innerHeight);
      return clamp((window.scrollY - storyTop) / span, 0, 1);
    };

    const handleWheel = (e: WheelEvent) => {
      if (
        preloaderActiveRef.current ||
        document.body.style.overflow === "hidden" ||
        Math.abs(e.deltaY) < 0.5
      ) {
        return;
      }

      const liveP = getLiveProgress();
      if (liveP < SWEEP_START - 0.02 || liveP > SWEEP_END + 0.025) {
        return;
      }

      const now = performance.now();
      const dir = e.deltaY > 0 ? 1 : -1;
      const absDelta = Math.abs(e.deltaY);

      // Unlock inertia tail FIRST so a fresh deliberate scroll at a boundary can pass through cleanly
      if (inertiaLocked) {
        const paused = now - lastWheelTime > 140;
        const reversedAfterCooldown =
          now >= stepCooldownUntilRef.current && dir !== lastStepDir;
        const reacceleratedAfterCooldown =
          now >= stepCooldownUntilRef.current &&
          absDelta > minAbsDeltaSinceStep * 1.8 &&
          absDelta >= 28;
        if (paused || reversedAfterCooldown || reacceleratedAfterCooldown) {
          inertiaLocked = false;
        }
      }

      const isLockedOrCooling =
        inertiaLocked || now < stepCooldownUntilRef.current;

      // Clean boundary passthrough to Hero U-Arc (up from Card 01) or Obsidian Portal (down from Card 06)
      if (
        !isLockedOrCooling &&
        dir < 0 &&
        stepTargetIdxRef.current === 0 &&
        liveP <= SWEEP_START + 0.015
      ) {
        wheelAccum = 0;
        return;
      }
      if (
        !isLockedOrCooling &&
        dir > 0 &&
        stepTargetIdxRef.current === LAST_INDEX &&
        liveP >= SWEEP_END - 0.015
      ) {
        wheelAccum = 0;
        return;
      }

      e.preventDefault();
      e.stopImmediatePropagation();

      if (inertiaLocked) {
        minAbsDeltaSinceStep = Math.min(minAbsDeltaSinceStep, absDelta);
        lastWheelTime = now;
        return;
      }

      if (now < stepCooldownUntilRef.current) {
        lastWheelTime = now;
        return;
      }

      if (dir !== accumDir || now - lastWheelTime > 160) {
        wheelAccum = 0;
      }
      accumDir = dir;
      wheelAccum += absDelta;
      lastWheelTime = now;

      if (wheelAccum < 24) {
        return;
      }

      let nextIdx: number;
      if (dir > 0 && liveP < SWEEP_START - 0.015) {
        nextIdx = 0;
      } else if (dir < 0 && liveP > SWEEP_END + 0.01) {
        nextIdx = LAST_INDEX;
      } else {
        nextIdx = clamp(stepTargetIdxRef.current + dir, 0, LAST_INDEX);
      }

      if (nextIdx === stepTargetIdxRef.current) {
        wheelAccum = 0;
        return;
      }

      scrollToCard(nextIdx);
      wheelAccum = 0;
      stepCooldownUntilRef.current = now + 760;
      inertiaLocked = true;
      lastStepDir = dir;
      minAbsDeltaSinceStep = absDelta;
    };

    const handleScrollIdle = () => {
      if (idleSnapTimer !== null) {
        window.clearTimeout(idleSnapTimer);
      }
      idleSnapTimer = window.setTimeout(() => {
        idleSnapTimer = null;
        if (
          preloaderActiveRef.current ||
          document.body.style.overflow === "hidden" ||
          performance.now() < stepCooldownUntilRef.current
        ) {
          return;
        }
        const liveP = getLiveProgress();
        if (liveP < SWEEP_START - 0.01 || liveP > SWEEP_END + 0.01) {
          return;
        }
        const rawFloat = seg(liveP, SWEEP_START, SWEEP_END) * LAST_INDEX;
        const targetIdx = clamp(Math.round(rawFloat), 0, LAST_INDEX);
        if (Math.abs(rawFloat - targetIdx) > 0.04) {
          scrollToCard(targetIdx);
        }
      }, 240);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        preloaderActiveRef.current ||
        document.body.style.overflow === "hidden"
      ) {
        return;
      }
      const activeTag = document.activeElement?.tagName;
      if (
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        activeTag === "SELECT"
      ) {
        return;
      }
      const liveP = getLiveProgress();
      if (liveP < SWEEP_START - 0.02 || liveP > SWEEP_END + 0.02) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToCard(activeIdxRef.current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToCard(activeIdxRef.current - 1);
      }
    };

    window.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
    });
    window.addEventListener("scroll", handleScrollIdle, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (idleSnapTimer !== null) {
        window.clearTimeout(idleSnapTimer);
      }
      window.removeEventListener("wheel", handleWheel, { capture: true });
      window.removeEventListener("scroll", handleScrollIdle);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [prefersReduced, scrollToCard]);

  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || preloaderActiveRef.current) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const p = rawPRef.current;
      if (p < 0.08 || p > 0.76) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        const nextIdx =
          dx < 0 ? activeIdxRef.current + 1 : activeIdxRef.current - 1;
        scrollToCard(nextIdx);
      }
    },
    [scrollToCard]
  );

  const activeProject = PROJECTS[activeIndex];
  const activeCountLabel = String(activeIndex + 1).padStart(2, "0");
  const totalCountLabel = String(PROJECT_COUNT).padStart(2, "0");
  const activeHero = HERO_STATES[prefersReduced ? 0 : heroStateIdx];
  const HeroBadgeIcon = activeHero.Icon;
  const heroYFrom = heroEnterDir === "top" ? -26 : 30;
  const heroSubYFrom = heroEnterDir === "top" ? -20 : 22;
  const heroCtaYFrom = heroEnterDir === "top" ? -16 : 20;

  if (prefersReduced) {
    const ReducedIcon = HERO_STATES[0].Icon;
    return (
      <>
        <section
          id="story"
          className="w-full bg-[#FFFFFF] px-6 pb-20 pt-28 sm:px-10 lg:px-14"
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="mx-auto max-w-5xl text-center">
              <h1 className="font-sans text-[clamp(2.05rem,8.8vw,2.85rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#1D1D1F] sm:text-[clamp(2.5rem,4.7vw,4.35rem)]">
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
                    <ReducedIcon
                      className="h-[0.52em] w-[0.52em]"
                      strokeWidth={2.2}
                    />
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

            <div className="mt-16 flex items-center justify-between border-b border-[#D2D2D7] pb-4">
              <span className="flex items-baseline gap-2 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#1D1D1F]">
                <span>Selected Works</span>
                <span className="font-mono text-[12px] font-normal text-[#86868B]">
                  {totalCountLabel}
                </span>
              </span>
              <TransitionLink
                href="/work"
                data-cursor="link"
                className="whitespace-nowrap font-sans text-[13px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F]"
              >
                Full Archive &rarr;
              </TransitionLink>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {PROJECTS.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  data-cursor="open"
                  onClick={(e) =>
                    onSelectProject(
                      project,
                      e.currentTarget.getBoundingClientRect()
                    )
                  }
                  className="group w-full cursor-pointer text-left"
                >
                  <div className="grayscale transition-[filter] duration-300 group-hover:grayscale-0">
                    <FilmstripPlate project={project} />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="font-serif text-[22px] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3]">
                      {project.title}
                    </span>
                    <span className="font-mono text-[12px] tabular-nums text-[#86868B]">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] text-[#86868B]">
                    {project.role}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section
          data-theme="dark"
          data-surface="dark"
          className="relative min-h-[72svh] w-full overflow-hidden bg-[#000000]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-[#2C2C2E]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#2C2C2E]"
          />

          <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap border border-[#2C2C2E] bg-[#000000] px-4 py-1.5 font-sans text-[12px] font-medium text-[#FFFFFF]">
            SERIF &amp; RULE
          </div>

          <div className="absolute left-6 top-[20svh] sm:left-[clamp(32px,5.5vw,88px)] sm:top-[clamp(112px,20svh,196px)]">
            <p className="font-serif text-[clamp(2.2rem,9.5vw,3rem)] font-normal leading-[1.02] tracking-[-0.025em] sm:text-[clamp(2.8rem,5.2vw,4.75rem)]">
              <span className="text-[#86868B]">Not just </span>
              <span className="text-[#FFFFFF]">visuals.</span>
            </p>
          </div>

          <div className="absolute bottom-[16svh] right-6 text-right sm:bottom-[clamp(56px,13svh,132px)] sm:right-[clamp(32px,5.5vw,88px)]">
            <p className="font-serif text-[clamp(2.2rem,9.5vw,3rem)] font-normal leading-[1.02] tracking-[-0.025em] sm:text-[clamp(2.8rem,5.2vw,4.75rem)]">
              <span className="text-[#FFFFFF]">Systems </span>
              <span className="text-[#86868B]">built to </span>
              <span className="text-[#FFFFFF]">run.</span>
            </p>
          </div>
        </section>
      </>
    );
  }

  return (
    <section
      id="story"
      ref={storyRef}
      className="relative h-[580vh] w-full bg-[#FFFFFF] max-lg:h-[490vh]"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`sticky top-0 h-[100svh] w-full overflow-hidden bg-[#FFFFFF] ${
          preloaderActive ? "z-[60]" : "z-0"
        }`}
      >
        {/* Full-Viewport Preloader Backdrop (dissolves cleanly into #FFFFFF Hero) */}
        <div
          ref={preloaderBgRef}
          data-surface="dark"
          aria-hidden={!preloaderActive}
          className="absolute inset-0 z-[5] bg-[#000000] will-change-[opacity]"
          style={
            initialPreloader
              ? { opacity: 1, visibility: "visible", pointerEvents: "auto" }
              : { opacity: 0, visibility: "hidden", pointerEvents: "none" }
          }
        />

        {/* Preloader Centered Lockup (SERIF & RULE + hairline, no year or index) */}
        <div
          ref={preloaderCenterRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] flex flex-col items-center justify-center px-6 text-center will-change-[opacity,transform]"
          style={
            initialPreloader
              ? { opacity: 1, visibility: "visible" }
              : { opacity: 0, visibility: "hidden" }
          }
        >
          <span className="font-serif text-[clamp(1.1rem,1.6vw,1.35rem)] font-normal uppercase leading-none tracking-[0.18em] text-[#FFFFFF]">
            SERIF <span className="italic text-[#86868B]">&amp;</span> RULE
          </span>

          <div className="mt-6 h-px w-[clamp(140px,18vw,220px)] bg-[#2C2C2E]">
            <span
              ref={preloaderBarRef}
              className="block h-full w-full origin-left bg-[#FFFFFF] will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        {/* Upper-Center Hero Overlay (framed by the sweeping U-arc of 6 tilted frames) */}
        <div
          ref={heroOverlayRef}
          className="pointer-events-none absolute inset-0 z-[20] h-full w-full will-change-transform"
          style={{ visibility: "visible" }}
        >
          <div
            ref={heroBlockRef}
            className="absolute inset-x-0 top-[calc(50%+32px)] mx-auto flex w-fit max-w-[92vw] flex-col items-center px-3 text-center sm:top-[clamp(108px,15.5svh,168px)] sm:px-5 will-change-[opacity,transform]"
            style={{
              opacity: initialPreloader ? 0 : 1,
              transform: "translate3d(0, 0, 0)",
            }}
          >
            <h1 className="font-sans text-[clamp(1.85rem,8vw,2.55rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#1D1D1F] sm:text-[clamp(2.35rem,4.3vw,3.95rem)]">
              <motion.span
                initial={false}
                animate={
                  heroRevealed
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: heroYFrom }
                }
                transition={
                  heroRevealed
                    ? { duration: 0.72, delay: 0.04, ease: SWAP_EASE }
                    : { duration: 0 }
                }
                className="flex items-center justify-center gap-x-[0.22em] whitespace-nowrap leading-[1.06] will-change-[opacity,transform]"
              >
                <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                  We build
                </span>
                <KineticWord word={activeHero.noun} delay={0} />
              </motion.span>

              <motion.span
                initial={false}
                animate={
                  heroRevealed
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: heroYFrom }
                }
                transition={
                  heroRevealed
                    ? { duration: 0.72, delay: 0.14, ease: SWAP_EASE }
                    : { duration: 0 }
                }
                className="mt-[0.02em] flex items-center justify-center gap-x-[0.22em] whitespace-nowrap leading-[1.06] will-change-[opacity,transform]"
              >
                <span className="inline-flex h-[1.18em] items-center leading-[1.06]">
                  that
                </span>
                <PersistentHeroBadge
                  stateKey={activeHero.key}
                  badgeBg={activeHero.badgeBg}
                  Icon={HeroBadgeIcon}
                />
                <KineticWord word={activeHero.outcome} delay={0.07} />
              </motion.span>
            </h1>

            <motion.p
              initial={false}
              animate={
                heroRevealed
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: heroSubYFrom }
              }
              transition={
                heroRevealed
                  ? { duration: 0.68, delay: 0.25, ease: SWAP_EASE }
                  : { duration: 0 }
              }
              className="mt-2.5 sm:mt-3.5 max-w-[32ch] font-sans text-[12.5px] leading-[1.45] text-[#6E6E73] sm:max-w-[42ch] sm:text-[14.5px] sm:leading-[1.5] will-change-[opacity,transform]"
            >
              Editorial Shopify storefronts, B2B web apps, and brand systems
              crafted in Mumbai.
            </motion.p>

            <div
              ref={heroCtaRef}
              className="mt-3.5 sm:mt-5 py-1"
              style={{ pointerEvents: initialPreloader ? "none" : "auto" }}
            >
              <motion.div
                initial={false}
                animate={
                  heroRevealed
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: heroCtaYFrom, scale: 0.97 }
                }
                transition={
                  heroRevealed
                    ? { duration: 0.66, delay: 0.35, ease: SWAP_EASE }
                    : { duration: 0 }
                }
                className="flex flex-nowrap sm:flex-wrap items-center justify-center gap-2 sm:gap-3 will-change-[opacity,transform]"
              >
                <button
                  type="button"
                  data-cursor="link"
                  onClick={onOpenInquiry}
                  className="inline-flex h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-5 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3] max-md:h-[40px] max-md:px-4 max-md:text-[13px] max-sm:h-[38px] max-sm:px-3.5 max-sm:text-[12px]"
                >
                  <span>Book a call</span>
                  <ArrowRight className="h-[14px] w-[14px]" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  data-cursor="link"
                  onClick={onExploreWork}
                  className="inline-flex h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-5 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F] max-md:h-[40px] max-md:px-4 max-md:text-[13px] max-sm:h-[38px] max-sm:px-3.5 max-sm:text-[12px]"
                >
                  Explore selected work
                </button>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Top Gallery Bar (fades in as filmstrip locks at SWEEP_START) */}
        <div
          ref={galleryTopRef}
          className="absolute inset-x-0 top-[92px] z-[20] flex items-center justify-between px-6 max-md:top-[78px] sm:px-10 lg:px-14"
          style={{ opacity: 0, pointerEvents: "none" }}
        >
          <div className="flex items-baseline gap-2">
            <span className="font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#1D1D1F]">
              Selected Works
            </span>
            <span className="font-mono text-[12px] tabular-nums text-[#86868B]">
              {activeCountLabel}/{totalCountLabel}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-cursor="link"
                aria-label="Previous project"
                disabled={activeIndex === 0}
                onClick={() => scrollToCard(activeIndex - 1)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#86868B] transition-colors duration-200 hover:text-[#1D1D1F] disabled:cursor-default disabled:opacity-35"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                data-cursor="link"
                aria-label="Next project"
                disabled={activeIndex === LAST_INDEX}
                onClick={() => scrollToCard(activeIndex + 1)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#86868B] transition-colors duration-200 hover:text-[#1D1D1F] disabled:cursor-default disabled:opacity-35"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <span className="hidden text-[#D2D2D7] sm:inline">/</span>

            <TransitionLink
              href="/work"
              data-cursor="link"
              className="hidden whitespace-nowrap font-sans text-[13px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F] sm:inline-flex"
            >
              Full Archive &rarr;
            </TransitionLink>
          </div>
        </div>

        {/* Shared 6 Orbit Frames + Circular-Flanked 16:9 Horizontal Filmstrip */}
        {VISUAL_SLOTS.map((slot, s) => {
          const projectIdx = wrapIndex(slot);
          const project = PROJECTS[projectIdx];
          return (
            <button
              key={`slot-${slot}`}
              ref={(el) => {
                slotRefs.current[s] = el;
              }}
              type="button"
              data-cursor="open"
              aria-label={
                slot === activeIndex || HERO_ARC_INDEX_BY_SLOT.has(slot)
                  ? `Open case study for ${project.title}`
                  : `Center ${project.title}`
              }
              onPointerEnter={() => {
                hoverSlotRef.current = s;
              }}
              onPointerLeave={() => {
                if (hoverSlotRef.current === s) hoverSlotRef.current = -1;
              }}
              onPointerDown={() => {
                hoverSlotRef.current = s;
              }}
              onPointerUp={(e) => {
                if (e.pointerType !== "mouse" && hoverSlotRef.current === s) {
                  hoverSlotRef.current = -1;
                }
              }}
              onPointerCancel={() => {
                if (hoverSlotRef.current === s) hoverSlotRef.current = -1;
              }}
              onClick={(e) => {
                if (preloaderActiveRef.current) return;
                if (
                  rawPRef.current < 0.08 ||
                  Math.abs(slot - activeFloatRef.current) < 0.35
                ) {
                  onSelectProject(
                    project,
                    e.currentTarget.getBoundingClientRect()
                  );
                } else {
                  scrollToCard(projectIdx);
                }
              }}
              className="group absolute left-0 top-0 cursor-pointer will-change-transform focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3]"
              style={{
                transformOrigin: "50% 50%",
                opacity: 0,
                borderRadius: "6px",
              }}
            >
              <FilmstripPlate project={project} isPreloader={preloaderActive} />
            </button>
          );
        })}

        {/* Centered Editorial Caption Directly Below Active 16:9 Card */}
        <div
          ref={captionWrapRef}
          className="pointer-events-none absolute inset-x-0 z-[20] flex flex-col items-center px-6 text-center"
          style={{ opacity: 0 }}
        >
          <p className="text-[13px] font-medium text-[#1D1D1F]">
            {activeProject.platform}
          </p>
          <p className="mt-0.5 text-[12.5px] text-[#86868B]">
            {activeProject.role}
          </p>

          <div className="mt-3 overflow-hidden pb-0.5">
            <div className="font-serif text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#1D1D1F]">
              {activeProject.title}
            </div>
          </div>

          <div
            ref={captionActionsWrapRef}
            className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
            style={{ pointerEvents: "none" }}
          >
            <span className="font-mono text-[12px] tabular-nums text-[#86868B]">
              {activeProject.year}
            </span>
            <button
              type="button"
              data-cursor="link"
              onClick={() => {
                const centerSlotIdx = VISUAL_SLOTS.indexOf(
                  activeIndex as (typeof VISUAL_SLOTS)[number]
                );
                const activeEl =
                  centerSlotIdx >= 0 ? slotRefs.current[centerSlotIdx] : null;
                const fallbackRect =
                  activeEl?.getBoundingClientRect() ??
                  new DOMRect(
                    window.innerWidth / 2 - 200,
                    window.innerHeight / 2 - 112,
                    400,
                    225
                  );
                onSelectProject(activeProject, fallbackRect);
              }}
              className="cursor-pointer text-[12px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F]"
            >
              Quick preview
            </button>
            <span aria-hidden="true" className="text-[#D2D2D7]">
              /
            </span>
            <TransitionLink
              href={`/work/${activeProject.slug}`}
              data-cursor="link"
              className="cursor-pointer text-[12px] font-medium text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3]"
            >
              Read full case study &rarr;
            </TransitionLink>
          </div>

          <p className="mt-3 line-clamp-2 max-w-[34ch] text-[13.5px] leading-[1.55] text-[#6E6E73] sm:hidden">
            {activeProject.synopsis}
          </p>
        </div>

        {/* Bottom Corner Marks */}
        <div
          ref={galleryBottomRef}
          className="pointer-events-none absolute inset-x-0 bottom-6 z-[20] flex items-center justify-between px-6 sm:bottom-7 sm:px-10 lg:px-14"
          style={{ opacity: 0 }}
        >
          <span className="font-sans text-[12px] text-[#6E6E73]">
            &copy; 2026
          </span>

          <div className="flex items-center gap-3">
            <span className="block h-[1.5px] w-[64px] bg-[#D2D2D7]">
              <span
                ref={progressBarRef}
                className="block h-full w-full origin-left bg-[#1D1D1F] will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
            <span className="font-mono text-[12px] tabular-nums text-[#6E6E73]">
              {activeCountLabel} / {totalCountLabel}
            </span>
          </div>
        </div>

        {/* Expanding Obsidian Portal (blooms from active 16:9 frame) */}
        <div
          ref={portalWrapRef}
          className="pointer-events-none absolute inset-0 z-[30]"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
        >
          <div
            ref={portalBoxRef}
            className="relative isolate overflow-hidden border border-[#2C2C2E] bg-[#000000] will-change-transform"
            style={{ opacity: 0 }}
          >
            {/* Interactive Cursor-Trail Plates Layer (z-10) */}
            <PortalTrailLayer
              active={portalInteractive}
              prefersReduced={prefersReduced}
            />

            {/* Crosshair Hairlines */}
            <span
              ref={portalCrossVRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-20 w-px origin-center bg-[#2C2C2E] will-change-transform"
              style={{
                opacity: 0,
                transform: "translate3d(-50%, 0, 0) scaleY(0)",
              }}
            />
            <span
              ref={portalCrossHRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px origin-center bg-[#2C2C2E] will-change-transform"
              style={{
                opacity: 0,
                transform: "translate3d(0, -50%, 0) scaleX(0)",
              }}
            />

            {/* Center Stamp */}
            <div
              ref={portalStampRef}
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 whitespace-nowrap border border-[#2C2C2E] bg-[#000000] px-4 py-1.5 font-sans text-[12px] font-medium text-[#FFFFFF] will-change-transform"
              style={{
                opacity: 0,
                transform: "translate3d(-50%, -50%, 0) scale(0.94)",
              }}
            >
              SERIF &amp; RULE
            </div>

            {/* Top-Left Statement */}
            <div
              ref={portalTopTextRef}
              className="pointer-events-none absolute left-6 top-[20svh] z-20 mix-blend-difference will-change-transform sm:left-[clamp(32px,5.5vw,88px)] sm:top-[clamp(112px,20svh,196px)]"
              style={{
                opacity: 0,
                transform: "translate3d(0, 18px, 0)",
              }}
            >
              <p className="font-serif text-[clamp(2.2rem,9.5vw,3rem)] font-normal leading-[1.02] tracking-[-0.025em] sm:text-[clamp(2.8rem,5.2vw,4.75rem)]">
                <span className="text-[#86868B]">Not just </span>
                <span className="text-[#FFFFFF]">visuals.</span>
              </p>
            </div>

            {/* Bottom-Right Statement */}
            <div
              ref={portalBottomTextRef}
              className="pointer-events-none absolute bottom-[16svh] right-6 z-20 text-right mix-blend-difference will-change-transform sm:bottom-[clamp(56px,13svh,132px)] sm:right-[clamp(32px,5.5vw,88px)]"
              style={{
                opacity: 0,
                transform: "translate3d(0, 18px, 0)",
              }}
            >
              <p className="font-serif text-[clamp(2.2rem,9.5vw,3rem)] font-normal leading-[1.02] tracking-[-0.025em] sm:text-[clamp(2.8rem,5.2vw,4.75rem)]">
                <span className="text-[#FFFFFF]">Systems </span>
                <span className="text-[#86868B]">built to </span>
                <span className="text-[#FFFFFF]">run.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
