"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { getProjectBySlug } from "@/data/projects";

const SMOOTH_EASE = [0.32, 0.72, 0, 1] as const;
const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;

// Identical command topology (M Q L Q Z) for smooth SVG path morphing.
const ENTER_CURVE = "M0,90 Q500,0 1000,90 L1000,1200 Q500,1200 0,1200 Z";
const FLAT_CURVE = "M0,0 Q500,0 1000,0 L1000,1200 Q500,1200 0,1200 Z";
const EXIT_CURVE = "M0,0 Q500,0 1000,0 L1000,1110 Q500,1200 0,1110 Z";

interface RouteMeta {
  index: string;
  label: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  "/": { index: "01", label: "Studio" },
  "/work": { index: "02", label: "Work" },
  "/process": { index: "03", label: "Process" },
};

function getRouteMeta(pathname: string): RouteMeta {
  if (ROUTE_META[pathname]) return ROUTE_META[pathname];
  if (pathname.startsWith("/work/")) {
    const slug = pathname.slice("/work/".length).split("/")[0];
    const project = getProjectBySlug(slug);
    if (project) {
      return { index: project.index, label: project.shortMark };
    }
  }
  return { index: "00", label: "Serif & Rule" };
}

type TransitionPhase = "idle" | "entering" | "holding" | "exiting";

interface PageTransitionContextValue {
  navigateTo: (href: string) => void;
  isTransitioning: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateTo: () => {},
  isTransitioning: false,
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [targetMeta, setTargetMeta] = useState<RouteMeta>(() =>
    getRouteMeta("/")
  );
  const [prefersReduced, setPrefersReduced] = useState(false);

  const targetPathRef = useRef<string | null>(null);
  const pushTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const clearTimer = (ref: { current: number | null }) => {
    if (ref.current !== null) {
      window.clearTimeout(ref.current);
      ref.current = null;
    }
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    return () => {
      clearTimer(pushTimerRef);
      clearTimer(exitTimerRef);
      clearTimer(idleTimerRef);
      clearTimer(safetyTimerRef);
    };
  }, []);

  const beginExit = useCallback(() => {
    clearTimer(safetyTimerRef);
    clearTimer(exitTimerRef);
    clearTimer(idleTimerRef);
    targetPathRef.current = null;

    exitTimerRef.current = window.setTimeout(() => {
      setPhase("exiting");
      idleTimerRef.current = window.setTimeout(() => {
        setPhase("idle");
      }, 860);
    }, 180);
  }, []);

  const navigateTo = useCallback(
    (href: string) => {
      const destPath = href.split("#")[0] || "/";

      if (destPath === pathname) {
        router.push(href);
        return;
      }

      if (prefersReduced) {
        router.push(href);
        return;
      }

      if (phase !== "idle") return;

      clearTimer(pushTimerRef);
      clearTimer(exitTimerRef);
      clearTimer(idleTimerRef);
      clearTimer(safetyTimerRef);

      targetPathRef.current = destPath;
      setTargetMeta(getRouteMeta(destPath));
      setPhase("entering");

      pushTimerRef.current = window.setTimeout(() => {
        setPhase("holding");
        router.push(href);

        safetyTimerRef.current = window.setTimeout(() => {
          beginExit();
        }, 1600);
      }, 620);
    },
    [pathname, prefersReduced, phase, router, beginExit]
  );

  useEffect(() => {
    if (
      (phase === "holding" || phase === "entering") &&
      targetPathRef.current &&
      pathname === targetPathRef.current
    ) {
      beginExit();
    }
  }, [pathname, phase, beginExit]);

  const contextValue = useMemo<PageTransitionContextValue>(
    () => ({
      navigateTo,
      isTransitioning: phase !== "idle",
    }),
    [navigateTo, phase]
  );

  return (
    <PageTransitionContext.Provider value={contextValue}>
      {children}

      {phase !== "idle" && (
        <div
          aria-hidden="true"
          data-surface="dark"
          className="pointer-events-auto fixed inset-0 z-[90] overflow-hidden"
        >
          {/* Bending SVG Curtain */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: phase === "exiting" ? "-100%" : "0%" }}
            transition={{
              duration: phase === "exiting" ? 0.82 : 0.78,
              ease: SMOOTH_EASE,
            }}
            className="absolute inset-x-0 will-change-transform"
            style={{ top: "-60px", height: "calc(100svh + 120px)" }}
          >
            <svg
              viewBox="0 0 1000 1200"
              preserveAspectRatio="none"
              className="h-full w-full fill-[#000000]"
            >
              <motion.path
                initial={{ d: ENTER_CURVE }}
                animate={{ d: phase === "exiting" ? EXIT_CURVE : FLAT_CURVE }}
                transition={{
                  duration: phase === "exiting" ? 0.82 : 0.78,
                  ease: SMOOTH_EASE,
                }}
              />
            </svg>
          </motion.div>

          {/* Centered Destination Label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={
                phase === "exiting"
                  ? { opacity: 0, y: -14 }
                  : { opacity: 1, y: 0 }
              }
              transition={
                phase === "exiting"
                  ? { duration: 0.32, ease: EASE_OUT_APPLE }
                  : { delay: 0.2, duration: 0.48, ease: EASE_OUT_APPLE }
              }
              className="flex flex-col items-center gap-2"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#86868B]">
                {targetMeta.index}
              </span>
              <span className="font-serif text-[clamp(2.8rem,7vw,5.25rem)] font-normal leading-none tracking-[-0.025em] text-[#FFFFFF]">
                {targetMeta.label}
              </span>
            </motion.div>
          </div>
        </div>
      )}
    </PageTransitionContext.Provider>
  );
}

interface TransitionLinkProps extends Omit<LinkProps, "href"> {
  href: string;
  className?: string;
  children: ReactNode;
  target?: string;
  rel?: string;
  "data-cursor"?: string;
  "aria-current"?: "page" | "step" | "location" | "date" | "time" | boolean;
  "aria-label"?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}

export function TransitionLink({
  href,
  onClick,
  target,
  children,
  ...rest
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { navigateTo } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    const isExternal = /^(https?:|mailto:|tel:)/.test(href);
    const isModified =
      e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

    if (isExternal || isModified || target === "_blank") return;

    const destPath = href.split("#")[0] || "/";
    if (destPath !== pathname) {
      e.preventDefault();
      navigateTo(href);
    }
  };

  return (
    <Link href={href} target={target} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
