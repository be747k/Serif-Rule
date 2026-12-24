"use client";

import { useEffect, useRef } from "react";

export default function MagneticCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let visible = false;
    let isMouseActive = false;
    let mode: "default" | "open" | "link" | "hide" = "default";
    let overDark = false;
    let rafId = 0;

    const disableForTouch = () => {
      visible = false;
      isMouseActive = false;
      document.body.classList.remove("custom-cursor-active");
    };

    const updateModeFromTarget = (target: Element | null) => {
      overDark = Boolean(target?.closest('[data-surface="dark"]'));
      if (target?.closest('[data-cursor="hide"]')) {
        mode = "hide";
      } else if (target?.closest('[data-cursor="open"]')) {
        mode = "open";
      } else if (target?.closest('[data-cursor="link"], a, button')) {
        mode = "link";
      } else {
        mode = "default";
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        disableForTouch();
        return;
      }

      if (!isMouseActive) {
        isMouseActive = true;
        document.body.classList.add("custom-cursor-active");
      }

      tx = e.clientX;
      ty = e.clientY;
      visible = true;
      updateModeFromTarget(e.target as HTMLElement | null);
    };

    const handleDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        disableForTouch();
      }
    };

    const handleClick = () => {
      if (!isMouseActive) return;
      window.setTimeout(() => {
        if (visible && isMouseActive && tx >= 0 && ty >= 0) {
          updateModeFromTarget(document.elementFromPoint(tx, ty));
        }
      }, 60);
    };

    const handleLeave = () => {
      visible = false;
    };

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;

      const ring = ringRef.current;
      const dot = dotRef.current;
      const label = labelRef.current;

      if (ring && dot && label) {
        const show = visible && isMouseActive && mode !== "hide";
        const scale = mode === "open" ? 1.7 : mode === "link" ? 0.55 : 1;
        ring.style.opacity = show ? "1" : "0";
        ring.style.transform = `translate3d(${(cx - 27).toFixed(1)}px, ${(cy - 27).toFixed(1)}px, 0) scale(${scale})`;

        if (mode === "open") {
          ring.style.backgroundColor = "#000000";
          ring.style.borderColor = "rgba(255, 255, 255, 0.28)";
        } else {
          ring.style.backgroundColor = "transparent";
          ring.style.borderColor = overDark
            ? "rgba(255, 255, 255, 0.7)"
            : "rgba(29, 29, 31, 0.65)";
        }

        label.style.opacity = show && mode === "open" ? "1" : "0";

        dot.style.opacity = show && mode === "default" ? "1" : "0";
        dot.style.backgroundColor = overDark ? "#FFFFFF" : "#1D1D1F";
        dot.style.transform = `translate3d(${(tx - 2.5).toFixed(1)}px, ${(ty - 2.5).toFixed(1)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("click", handleClick);
    document.addEventListener("pointerleave", handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("pointerleave", handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-[54px] w-[54px] items-center justify-center rounded-full border border-[#1D1D1F]/65 transition-[background-color,border-color,opacity] duration-200 lg:flex"
        style={{ opacity: 0 }}
      >
        <span
          ref={labelRef}
          className="font-mono text-[6px] font-medium uppercase leading-none tracking-[0.16em] text-[#FFFFFF] transition-opacity duration-150"
          style={{ opacity: 0 }}
        >
          OPEN
        </span>
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-[5px] w-[5px] rounded-full bg-[#1D1D1F] transition-opacity duration-150 lg:block"
        style={{ opacity: 0 }}
      />
    </>
  );
}
