"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";

interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: string | number,
    offset?: number,
    duration?: number,
    easing?: "expoOut" | "inOutCubic"
  ) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProps {
  children: ReactNode;
}

const EXPO_OUT = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));
const EASE_IN_OUT_CUBIC = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<Lenis | null>(null);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback(
    (
      target: string | number,
      offset = -68,
      duration = 1.15,
      easing: "expoOut" | "inOutCubic" = "expoOut"
    ) => {
      const lenis = lenisRef.current;
      const easeFn = easing === "inOutCubic" ? EASE_IN_OUT_CUBIC : EXPO_OUT;

      if (lenis) {
        if (target === "#") {
          lenis.scrollTo(0, { duration, easing: easeFn });
          return;
        }

        if (typeof target === "number") {
          lenis.scrollTo(target, { duration, easing: easeFn });
          return;
        }

        const el = document.querySelector(target);
        if (el instanceof HTMLElement) {
          lenis.scrollTo(el, { offset, duration, easing: easeFn });
        }
        return;
      }

    if (target === "#" || target === 0) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }

    const el = document.querySelector(target);
    if (el instanceof HTMLElement) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;

    const destroyLenis = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const initLenis = () => {
      destroyLenis();
      if (mq.matches) return;

      const lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.85,
        smoothWheel: true,
        syncTouch: false,
        respectReducedMotion: true,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
    };

    initLenis();
    mq.addEventListener("change", initLenis);

    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const targetNode = event.target as HTMLElement | null;
      const anchor = targetNode?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      if (href === "#") {
        event.preventDefault();
        scrollTo("#");
        return;
      }

      const targetEl = document.querySelector(href);
      if (targetEl instanceof HTMLElement) {
        event.preventDefault();
        scrollTo(href, -68);
        if (window.location.hash !== href) {
          window.history.pushState(null, "", href);
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      mq.removeEventListener("change", initLenis);
      document.removeEventListener("click", handleAnchorClick);
      destroyLenis();
    };
  }, [scrollTo]);

  const contextValue = useMemo(
    () => ({ stop, start, scrollTo }),
    [stop, start, scrollTo]
  );

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SmoothScrollContext.Provider>
  );
}
