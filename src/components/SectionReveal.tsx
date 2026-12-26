"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  clip?: boolean;
}

const EASE_OUT_APPLE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MOVE_DURATION_MS = 760;
const OPACITY_DURATION_MS = 620;

export default function SectionReveal({
  children,
  className,
  delay = 0,
  distance = 32,
  clip = true,
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let state: "visible" | "hidden-bottom" | "hidden-top" = "visible";
    let rafId: number | null = null;
    let settleTimer: number | null = null;

    const clearPending = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
    };

    const setRestVisible = () => {
      clearPending();
      state = "visible";
      el.style.transition = "none";
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.clipPath = "none";
      el.style.willChange = "auto";
      el.setAttribute("data-reveal-state", "visible");
    };

    const armHidden = (from: "bottom" | "top") => {
      clearPending();
      state = from === "bottom" ? "hidden-bottom" : "hidden-top";
      const y = from === "bottom" ? distance : -distance;
      const inset = from === "bottom" ? "inset(10% 0% 0% 0%)" : "inset(0% 0% 10% 0%)";

      el.style.transition = "none";
      el.style.willChange = "transform, clip-path, opacity";
      el.style.opacity = "0";
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      el.style.clipPath = clip ? inset : "none";
      el.setAttribute("data-reveal-state", state);
    };

    const playReveal = () => {
      if (state === "visible") return;
      const fromTop = state === "hidden-top";
      state = "visible";
      el.setAttribute(
        "data-reveal-dir",
        fromTop ? "top-to-bottom" : "bottom-to-top"
      );
      el.setAttribute("data-reveal-state", "visible");

      clearPending();
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        el.style.transition = `transform ${MOVE_DURATION_MS}ms ${EASE_OUT_APPLE} ${delay}ms, clip-path ${MOVE_DURATION_MS}ms ${EASE_OUT_APPLE} ${delay}ms, opacity ${OPACITY_DURATION_MS}ms ${EASE_OUT_APPLE} ${delay}ms`;
        el.style.opacity = "1";
        el.style.transform = "translate3d(0, 0, 0)";
        el.style.clipPath = clip ? "inset(0% 0% 0% 0%)" : "none";

        settleTimer = window.setTimeout(() => {
          settleTimer = null;
          el.style.transform = "none";
          el.style.clipPath = "none";
          el.style.willChange = "auto";
        }, MOVE_DURATION_MS + delay + 80);
      });
    };

    if (mq.matches) {
      el.setAttribute("data-reveal-dir", "initial");
      setRestVisible();
      return;
    }

    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.top >= vh) {
      armHidden("bottom");
    } else if (rect.bottom <= 0) {
      armHidden("top");
    } else {
      el.setAttribute("data-reveal-dir", "initial");
      setRestVisible();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting) {
          if (entry.boundingClientRect.bottom <= 0) {
            armHidden("top");
          } else if (entry.boundingClientRect.top >= window.innerHeight) {
            armHidden("bottom");
          }
          return;
        }

        playReveal();
      },
      { threshold: 0 }
    );

    observer.observe(el);

    const handleMotionChange = () => {
      if (mq.matches) {
        observer.disconnect();
        el.setAttribute("data-reveal-dir", "initial");
        setRestVisible();
      }
    };
    mq.addEventListener("change", handleMotionChange);

    return () => {
      clearPending();
      observer.disconnect();
      mq.removeEventListener("change", handleMotionChange);
    };
  }, [delay, distance, clip]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
