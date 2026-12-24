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
  ArrowDown,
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
const SWEEP_START = 0.15;
const SWEEP_END = 0.72;
const PORTAL_START = 0.74;
const PORTAL_END = 0.88;
const PROJECT_COUNT = PROJECTS.length;
const LAST_INDEX = PROJECT_COUNT - 1;

// Visual slots -2..7 wrap PROJECTS circularly so both flanks stay populated from card 01 to card 06.
const VISUAL_SLOTS = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7] as const;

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
  cardW: number;
  cardH: number;
  gap: number;
  startScale: number;
  startCenterY: number;
  galleryCenterY: number;
}

function getFilmstripMetrics(
  W: number,
  Hh: number,
  heroBottom: number
): FilmstripMetrics {
  const isMobile = W < 640;
  const isTablet = W >= 640 && W < 1024;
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

  const startScale = isMobile ? 1.0 : 0.94;
  const resolvedHeroBottom =
    heroBottom > 0 ? heroBottom : Hh * (isMobile ? 0.42 : 0.41);
  const bottomReserve = isMobile ? 190 : 54;
  const availH = Math.max(cardH + 16, Hh - bottomReserve - resolvedHeroBottom);
  const topGap = isMobile
    ? clamp((availH - cardH) * 0.4, 24, 48)
    : clamp((availH - cardH) * 0.38, 30, 68);
  const startCenterY = resolvedHeroBottom + topGap + cardH / 2;
  const galleryCenterY = Hh * (isMobile ? 0.39 : 0.47);

  return {
    W,
    Hh,
    isMobile,
    cardW,
    cardH,
    gap,
    startScale,
    startCenterY,
    galleryCenterY,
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

function FilmstripPlate({ project }: { project: Project }) {
  return (
    <div className="relative aspect-video h-full w-full overflow-hidden rounded-[2px] border border-[#D2D2D7] bg-[#F5F5F7] transition-colors duration-200 group-hover:border-[#1D1D1F]/30">
      {project.image ? (
        <img
          src={project.image}
          alt={project.title}
          draggable={false}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="relative h-full w-full bg-[#1D1D1F] p-2.5 text-[#FFFFFF] sm:p-3.5">
          <div className="flex h-full w-full flex-col justify-between border border-[#3A3A3C] p-2.5 sm:p-3.5">
            <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.12em] max-sm:text-[8px]">
              <span className="font-medium text-[#FFFFFF]">
                {project.index}
              </span>
              <span className="text-[#86868B]">{project.shortPlatform}</span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-2 text-center">
              <span className="mb-2 block h-px w-7 bg-[#3A3A3C]" />
              <span className="font-serif text-[clamp(1.35rem,2.3vw,2.15rem)] font-normal leading-[1] tracking-[-0.02em] text-[#FFFFFF]">
                {project.title}
              </span>
              <span className="mt-2 block h-px w-7 bg-[#3A3A3C]" />
            </div>

            <div className="flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#86868B] max-sm:text-[7.5px]">
              <span>{project.year}</span>
              <span>CASE RECORD</span>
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
  const { scrollTo } = useSmoothScroll();
  const storyRef = useRef<HTMLElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const heroBlockRef = useRef<HTMLDivElement | null>(null);
  const heroBottomRef = useRef<number>(0);
  const heroCtaRef = useRef<HTMLDivElement | null>(null);
  const mobileHeroMetaRef = useRef<HTMLDivElement | null>(null);

  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const galleryTopRef = useRef<HTMLDivElement | null>(null);
  const captionWrapRef = useRef<HTMLDivElement | null>(null);
  const captionActionRef = useRef<HTMLButtonElement | null>(null);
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

  const hoverSlotRef = useRef(-1);
  const activeIdxRef = useRef(0);
  const activeFloatRef = useRef(0);
  const rawPRef = useRef(0);
  const heroVisibleRef = useRef(true);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const scrollToCard = useCallback(
    (index: number) => {
      const clampedIdx = clamp(index, 0, LAST_INDEX);
      const storyEl = storyRef.current;
      if (!storyEl) return;
      const span = Math.max(1, storyEl.offsetHeight - window.innerHeight);
      const targetP =
        SWEEP_START + (clampedIdx / LAST_INDEX) * (SWEEP_END - SWEEP_START);
      scrollTo(storyEl.offsetTop + span * targetP);
    },
    [scrollTo]
  );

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

    let trackFloat = seg(initRawP, SWEEP_START, SWEEP_END) * LAST_INDEX;
    const hoverPulls = new Float32Array(VISUAL_SLOTS.length);
    let introElapsed = 0;
    let introFinished = initRawP >= 0.04;
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetY = window.scrollY;
      const metrics = getFilmstripMetrics(
        window.innerWidth,
        window.innerHeight,
        heroBottomRef.current
      );
      const {
        W,
        Hh,
        isMobile,
        cardW,
        cardH,
        gap,
        startScale,
        startCenterY,
        galleryCenterY,
      } = metrics;
      const isTouchLike = isMobile || W < 1024 || coarsePointer;

      sy = damp(sy, targetY, isTouchLike ? 13 : 10, dt);
      if (Math.abs(targetY - sy) < 0.25) sy = targetY;

      const rect = storyEl.getBoundingClientRect();
      const storyTop = rect.top + targetY;
      const storySpan = Math.max(1, storyEl.offsetHeight - Hh);
      const rawP = clamp((sy - storyTop) / storySpan, 0, 1);
      rawPRef.current = rawP;
      heroVisibleRef.current = rawP <= 0.08;

      // Hero lifts and fades softly on pixel 1 (0.00 -> 0.12)
      const heroOverlay = heroOverlayRef.current;
      if (heroOverlay) {
        const heroExit = smoothstep(seg(rawP, 0.0, 0.12));
        heroOverlay.style.opacity = (1 - heroExit).toFixed(3);
        heroOverlay.style.transform = `translate3d(0, ${(-40 * heroExit).toFixed(
          1
        )}px, 0) scale(${(1 - 0.025 * heroExit).toFixed(4)})`;
        heroOverlay.style.visibility = heroExit >= 0.999 ? "hidden" : "visible";
      }
      if (heroCtaRef.current) {
        heroCtaRef.current.style.pointerEvents = rawP < 0.05 ? "auto" : "none";
      }

      // Filmstrip glides up to dead center (0.00 -> 0.14)
      const stripLift = smoothstep(seg(rawP, 0.0, 0.14));
      const stripCenterY = lerp(startCenterY, galleryCenterY, stripLift);
      const stripScale = lerp(startScale, 1.0, stripLift);
      const stepX = (cardW + gap) * stripScale;

      if (mobileHeroMetaRef.current) {
        mobileHeroMetaRef.current.style.top = `${(startCenterY + cardH / 2 + 18).toFixed(1)}px`;
        mobileHeroMetaRef.current.style.display = Hh < 700 ? "none" : "block";
      }

      // Horizontal sweep (0.15 -> 0.72)
      const targetFloat = seg(rawP, SWEEP_START, SWEEP_END) * LAST_INDEX;
      trackFloat = damp(trackFloat, targetFloat, isTouchLike ? 11 : 8.5, dt);
      if (Math.abs(targetFloat - trackFloat) < 0.0004) {
        trackFloat = targetFloat;
      }
      activeFloatRef.current = trackFloat;

      const nearestIdx = clamp(Math.round(trackFloat), 0, LAST_INDEX);
      if (nearestIdx !== activeIdxRef.current) {
        activeIdxRef.current = nearestIdx;
        setActiveIndex(nearestIdx);
      }

      // Black Portal expansion (0.74 -> 0.88) wired directly from the center 16:9 frame
      const pPortal = easeInOutCubic(seg(rawP, PORTAL_START, PORTAL_END));
      const portalFadeIn = smoothstep(seg(rawP, PORTAL_START, 0.81));
      const centerCardFadeOut = smoothstep(seg(rawP, 0.75, 0.83));
      const flanksFadeOut = smoothstep(seg(rawP, PORTAL_START, 0.81));

      if (!introFinished) {
        introElapsed += dt * (rawP > 0.025 ? 3.2 : 1);
        if (introElapsed >= 1.57) {
          introFinished = true;
        }
      }

      for (let s = 0; s < VISUAL_SLOTS.length; s++) {
        const el = slotRefs.current[s];
        if (!el) continue;

        const slot = VISUAL_SLOTS[s];
        const d = Math.abs(slot - trackFloat);
        const eased = smoothstep(clamp(d / 0.85, 0, 1));

        const wantsHover = hoverSlotRef.current === s ? 1 : 0;
        hoverPulls[s] = damp(hoverPulls[s], wantsHover, 12, dt);
        const hp = hoverPulls[s];

        const baseGray = eased * 100;
        const gray = lerp(baseGray, Math.min(baseGray, 25), hp);
        const baseOpacity = lerp(1, 0.85, eased);
        let opacity = lerp(baseOpacity, Math.max(baseOpacity, 0.96), hp);
        let cardScale = stripScale * lerp(1, 0.985, eased);

        let xCenter = W / 2 + (slot - trackFloat) * stepX;
        let yCenter = stripCenterY;

        if (rawP > PORTAL_START) {
          if (slot === LAST_INDEX) {
            yCenter = lerp(stripCenterY, Hh / 2, pPortal);
            cardScale *= lerp(1, 1.18, pPortal);
            opacity *= 1 - centerCardFadeOut;
          } else {
            const dir = Math.sign(slot - trackFloat) || -1;
            xCenter += dir * W * 0.28 * pPortal;
            cardScale *= lerp(1, 0.9, pPortal);
            opacity *= 1 - flanksFadeOut;
          }
        }

        const xFinal = xCenter - cardW / 2;
        const yFinal = yCenter - cardH / 2;

        // Smooth right-to-left bending entrance on initial load
        const waveOrder = clamp(slot + 1, 0, 5);
        const cardDelay = 0.14 + waveOrder * 0.065;
        const cardDur = 1.05;
        const tIntro = introFinished
          ? 1
          : clamp((introElapsed - cardDelay) / cardDur, 0, 1);
        const k = 1 - easeOutQuart(tIntro);

        let transform = `translate3d(${xFinal.toFixed(1)}px, ${yFinal.toFixed(
          1
        )}px, 0) scale(${cardScale.toFixed(4)})`;

        if (k > 0.0005) {
          const introX = W * (isMobile ? 0.36 : 0.24) * k;
          const introY =
            (isMobile ? 16 : 26) * Math.sin(k * Math.PI * 0.7) + 14 * k;
          const introSkewX = -4.5 * Math.pow(k, 0.8);
          const introRot = 1.5 * k;
          const introScale = lerp(0.95, 1, 1 - k);
          const introAlpha = smoothstep(clamp(tIntro / 0.45, 0, 1));
          opacity *= introAlpha;
          transform = `translate3d(${(xFinal + introX).toFixed(1)}px, ${(
            yFinal + introY
          ).toFixed(1)}px, 0) scale(${(cardScale * introScale).toFixed(
            4
          )}) skewX(${introSkewX.toFixed(2)}deg) rotate(${introRot.toFixed(
            2
          )}deg)`;
        }

        el.style.width = `${cardW.toFixed(1)}px`;
        el.style.height = `${cardH.toFixed(1)}px`;
        el.style.transform = transform;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter =
          gray > 0.5 ? `grayscale(${gray.toFixed(1)}%)` : "none";
        el.style.boxShadow =
          d < 0.35 && rawP <= PORTAL_START && k < 0.25
            ? "0 24px 60px rgba(0, 0, 0, 0.11)"
            : "none";
        el.style.zIndex = String(d < 0.35 ? 25 : 20 - Math.round(d));
        el.style.pointerEvents = rawP < 0.75 ? "auto" : "none";
      }

      // Gallery chrome fades in as strip reaches center (0.09 -> 0.15) and fades out before portal (0.72 -> 0.77)
      const chromeIn = smoothstep(seg(rawP, 0.09, 0.15));
      const chromeOut = smoothstep(seg(rawP, 0.72, 0.77));
      const chromeAlpha = chromeIn * (1 - chromeOut);

      if (galleryTopRef.current) {
        galleryTopRef.current.style.opacity = chromeAlpha.toFixed(3);
        galleryTopRef.current.style.transform = `translate3d(0, ${((1 - chromeIn) * 8 - chromeOut * 8).toFixed(1)}px, 0)`;
        galleryTopRef.current.style.pointerEvents =
          chromeAlpha > 0.5 ? "auto" : "none";
      }

      if (captionWrapRef.current) {
        const capTop = galleryCenterY + cardH / 2 + (isMobile ? 22 : 28);
        captionWrapRef.current.style.top = `${capTop.toFixed(1)}px`;
        captionWrapRef.current.style.opacity = chromeAlpha.toFixed(3);
        captionWrapRef.current.style.transform = `translate3d(0, ${((1 - chromeIn) * 14 + chromeOut * 10).toFixed(1)}px, 0)`;
      }
      if (captionActionRef.current) {
        captionActionRef.current.style.pointerEvents =
          chromeAlpha > 0.5 ? "auto" : "none";
      }

      if (galleryBottomRef.current) {
        galleryBottomRef.current.style.opacity = chromeAlpha.toFixed(3);
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(trackFloat / LAST_INDEX).toFixed(4)})`;
      }

      // Obsidian portal geometry & interior choreography
      const boxW = lerp(cardW, W, pPortal);
      const boxH = lerp(cardH, Hh, pPortal);
      const boxX = lerp(W / 2 - cardW / 2, 0, pPortal);
      const boxY = lerp(galleryCenterY - cardH / 2, 0, pPortal);
      const boxRadius = lerp(2, 0, pPortal);

      const isPortalInteractive = rawP >= 0.84 && portalFadeIn > 0.85;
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
        portalBoxRef.current.style.transform = `translate3d(${boxX.toFixed(1)}px, ${boxY.toFixed(1)}px, 0)`;
        portalBoxRef.current.style.borderRadius = `${boxRadius.toFixed(2)}px`;
        portalBoxRef.current.style.opacity = portalFadeIn.toFixed(3);
        portalBoxRef.current.style.borderColor =
          pPortal > 0.96 ? "rgba(44, 44, 46, 0)" : "rgba(44, 44, 46, 1)";
      }

      const crossP = smoothstep(seg(rawP, 0.83, 0.9));
      if (portalCrossVRef.current) {
        portalCrossVRef.current.style.opacity = crossP.toFixed(3);
        portalCrossVRef.current.style.transform = `translate3d(-50%, 0, 0) scaleY(${crossP.toFixed(4)})`;
      }
      if (portalCrossHRef.current) {
        portalCrossHRef.current.style.opacity = crossP.toFixed(3);
        portalCrossHRef.current.style.transform = `translate3d(0, -50%, 0) scaleX(${crossP.toFixed(4)})`;
      }

      const stampP = smoothstep(seg(rawP, 0.84, 0.9));
      if (portalStampRef.current) {
        portalStampRef.current.style.opacity = stampP.toFixed(3);
        portalStampRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${lerp(0.94, 1, stampP).toFixed(4)})`;
      }

      const topTextP = smoothstep(seg(rawP, 0.85, 0.92));
      if (portalTopTextRef.current) {
        portalTopTextRef.current.style.opacity = topTextP.toFixed(3);
        portalTopTextRef.current.style.transform = `translate3d(0, ${lerp(18, 0, topTextP).toFixed(1)}px, 0)`;
      }

      const bottomTextP = smoothstep(seg(rawP, 0.87, 0.94));
      if (portalBottomTextRef.current) {
        portalBottomTextRef.current.style.opacity = bottomTextP.toFixed(3);
        portalBottomTextRef.current.style.transform = `translate3d(0, ${lerp(18, 0, bottomTextP).toFixed(1)}px, 0)`;
      }

      // Navbar dark surface sync on edge transitions
      const navH = W < 768 ? 64 : 72;
      const isPortalDark = rawP >= 0.82 && boxY <= navH && portalFadeIn > 0.75;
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
      window.cancelAnimationFrame(rafId);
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

  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;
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
              <span className="inline-block whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B] max-sm:text-[9.5px] max-sm:tracking-[0.11em]">
                <span className="sm:hidden">
                  MUMBAI &middot; BRAND, UI/UX &amp; STOREFRONTS
                </span>
                <span className="hidden sm:inline">
                  MUMBAI &middot; BRAND SYSTEMS, UI/UX &amp; BESPOKE DIGITAL
                  STOREFRONTS
                </span>
              </span>
              <h1 className="mt-3 font-sans text-[clamp(2.05rem,8.8vw,2.85rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#1D1D1F] sm:text-[clamp(2.5rem,4.7vw,4.35rem)]">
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
              <span className="flex items-baseline gap-1.5 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#1D1D1F]">
                <span>Archive</span>
                <sup className="font-mono text-[10px] tracking-[0.06em] text-[#86868B]">
                  ({totalCountLabel})
                </sup>
              </span>
              <TransitionLink
                href="/work"
                data-cursor="link"
                className="whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#86868B] transition-colors duration-200 hover:text-[#1D1D1F]"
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
                  <FilmstripPlate project={project} />
                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="font-serif text-[22px] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3]">
                      {project.title}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#86868B]">
                      {project.index} / {project.year}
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

          <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap border border-[#2C2C2E] bg-[#000000] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]">
            SERIF &amp; RULE&nbsp;&nbsp;/&nbsp;&nbsp;MUMBAI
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
      className="relative h-[490vh] w-full bg-[#FFFFFF] max-lg:h-[420vh]"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#FFFFFF]"
      >
        {/* Morphing Hero Overlay (glides out smoothly on pixel 1) */}
        <div
          ref={heroOverlayRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full will-change-transform"
        >
          <div
            ref={heroBlockRef}
            className="absolute inset-x-0 top-[clamp(80px,10svh,114px)] flex flex-col items-center px-4 text-center sm:px-5"
          >
            <div className="overflow-hidden">
              <span className="hero-mask-enter inline-block whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B] max-sm:text-[9.5px] max-sm:tracking-[0.11em]">
                <span className="sm:hidden">
                  MUMBAI &middot; BRAND, UI/UX &amp; STOREFRONTS
                </span>
                <span className="hidden sm:inline">
                  MUMBAI &middot; BRAND SYSTEMS, UI/UX &amp; BESPOKE DIGITAL
                  STOREFRONTS
                </span>
              </span>
            </div>

            <div className="mt-3 overflow-visible pb-1">
              <h1
                className="hero-mask-enter font-sans text-[clamp(2.3rem,9.4vw,3.1rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#1D1D1F] sm:text-[clamp(2.5rem,4.7vw,4.35rem)]"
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

            <div className="mt-3 overflow-hidden sm:mt-3.5">
              <p
                className="hero-mask-enter max-w-[34ch] font-sans text-[13.5px] leading-[1.5] text-[#6E6E73] sm:max-w-[46ch] sm:text-[14.5px]"
                style={{ animationDelay: "0.16s" }}
              >
                Editorial Shopify storefronts, B2B web apps, and brand systems
                crafted in Mumbai.
              </p>
            </div>

            <div
              ref={heroCtaRef}
              className="mt-5 overflow-hidden py-1.5 max-md:mt-4"
              style={{ pointerEvents: "auto" }}
            >
              <div
                className="hero-mask-enter flex flex-wrap items-center justify-center gap-3"
                style={{ animationDelay: "0.24s" }}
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
          </div>

          {/* Mobile Active Case Readout right below the 16:9 strip */}
          <div
            ref={mobileHeroMetaRef}
            className="absolute inset-x-0 sm:hidden"
            style={{ display: "block" }}
          >
            <div className="mx-auto w-[86vw] overflow-hidden">
              <div
                className="hero-mask-enter border-t border-[#D2D2D7] pt-3.5 text-left"
                style={{ animationDelay: "0.32s" }}
              >
                <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#86868B]">
                  <span>01 / {totalCountLabel}</span>
                  <span>{PROJECTS[0].platform.toUpperCase()}</span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <span className="font-serif text-[26px] font-normal leading-[1.06] text-[#1D1D1F]">
                    {PROJECTS[0].title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[#86868B]">
                    {PROJECTS[0].year}
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-[#6E6E73]">
                  {PROJECTS[0].role}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Architectural Strip */}
          <div className="absolute inset-x-6 bottom-5 overflow-hidden sm:inset-x-10 sm:bottom-6 lg:inset-x-14">
            <div
              className="hero-mask-enter"
              style={{ animationDelay: "0.34s" }}
            >
              {/* Mobile capability bar + scroll cue */}
              <div className="sm:hidden">
                <div className="flex items-center justify-between border-y border-[#D2D2D7] py-2.5 font-mono text-[9px] uppercase tracking-[0.11em] text-[#6E6E73]">
                  <span>01 SHOPIFY</span>
                  <span>02 NEXT.JS</span>
                  <span>03 IDENTITY</span>
                </div>
                <div className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#86868B]">
                  <span>SCROLL TO EXPLORE</span>
                  <ArrowDown className="h-3 w-3" strokeWidth={1.5} />
                </div>
              </div>

              {/* Desktop bottom bar */}
              <div className="hidden items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B] sm:flex">
                <span>
                  01 / {totalCountLabel} &middot; {PROJECTS[0].title}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span>SCROLL TO EXPLORE</span>
                  <ArrowDown className="h-3 w-3" strokeWidth={1.5} />
                </span>
                <span>MUMBAI, IN</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Gallery Bar (fades in as filmstrip lifts to center) */}
        <div
          ref={galleryTopRef}
          className="absolute inset-x-0 top-[92px] z-20 flex items-center justify-between px-6 max-md:top-[78px] sm:px-10 lg:px-14"
          style={{ opacity: 0, pointerEvents: "none" }}
        >
          <div className="flex items-baseline gap-1.5">
            <span className="font-sans text-[14px] font-medium tracking-[-0.01em] text-[#1D1D1F]">
              Archive
            </span>
            <sup className="font-mono text-[10px] tracking-[0.06em] text-[#86868B]">
              ({activeCountLabel}/{totalCountLabel})
            </sup>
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
              className="hidden whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#86868B] transition-colors duration-200 hover:text-[#1D1D1F] sm:inline-flex"
            >
              Full Archive &rarr;
            </TransitionLink>
          </div>
        </div>

        {/* Circular-Flanked 16:9 Horizontal Filmstrip */}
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
                slot === activeIndex
                  ? `Open case study for ${project.title}`
                  : `Center ${project.title}`
              }
              onPointerEnter={() => {
                hoverSlotRef.current = s;
              }}
              onPointerLeave={() => {
                if (hoverSlotRef.current === s) hoverSlotRef.current = -1;
              }}
              onClick={(e) => {
                if (Math.abs(slot - activeFloatRef.current) < 0.35) {
                  onSelectProject(
                    project,
                    e.currentTarget.getBoundingClientRect()
                  );
                } else {
                  scrollToCard(projectIdx);
                }
              }}
              className="group absolute left-0 top-0 cursor-pointer will-change-transform focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0071E3]"
              style={{ transformOrigin: "50% 50%", opacity: 0 }}
            >
              <FilmstripPlate project={project} />
            </button>
          );
        })}

        {/* Centered Editorial Caption Directly Below Active 16:9 Card */}
        <div
          ref={captionWrapRef}
          className="pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center px-6 text-center"
          style={{ opacity: 0 }}
        >
          <p className="text-[13px] font-medium text-[#1D1D1F]">
            {activeProject.platform}
          </p>
          <p className="mt-0.5 text-[12.5px] text-[#86868B]">
            {activeProject.role}
          </p>

          <div className="mt-3 overflow-hidden pb-0.5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProject.id}
                initial={{ y: "75%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-75%", opacity: 0 }}
                transition={{ duration: 0.36, ease: SWAP_EASE }}
                className="font-serif text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#1D1D1F]"
              >
                {activeProject.title}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-2 flex items-center justify-center gap-4">
            <span className="font-mono text-[11px] text-[#86868B]">
              {activeProject.year}
            </span>
            <button
              ref={captionActionRef}
              type="button"
              data-cursor="link"
              style={{ pointerEvents: "none" }}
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
              className="cursor-pointer text-[12px] font-medium text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3]"
            >
              View case &rarr;
            </button>
          </div>

          <p className="mt-3 line-clamp-2 max-w-[34ch] text-[13.5px] leading-[1.55] text-[#6E6E73] sm:hidden">
            {activeProject.synopsis}
          </p>
        </div>

        {/* Bottom Corner Marks */}
        <div
          ref={galleryBottomRef}
          className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex items-center justify-between px-6 sm:bottom-7 sm:px-10 lg:px-14"
          style={{ opacity: 0 }}
        >
          <span className="font-mono text-[11px] text-[#6E6E73]">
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
            <span className="font-mono text-[10.5px] tabular-nums tracking-[0.12em] text-[#86868B]">
              {activeCountLabel} / {totalCountLabel}
            </span>
          </div>
        </div>

        {/* Expanding Obsidian Portal (blooms from active 16:9 frame) */}
        <div
          ref={portalWrapRef}
          className="pointer-events-none absolute inset-0 z-30"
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
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 whitespace-nowrap border border-[#2C2C2E] bg-[#000000] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF] will-change-transform"
              style={{
                opacity: 0,
                transform: "translate3d(-50%, -50%, 0) scale(0.94)",
              }}
            >
              SERIF &amp; RULE&nbsp;&nbsp;/&nbsp;&nbsp;MUMBAI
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
