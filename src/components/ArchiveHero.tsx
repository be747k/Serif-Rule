"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import {
  ARCHIVE_FILTERS,
  ARCHIVE_VOLUMES,
  type ArchiveCategory,
  type ArchiveVolume,
} from "@/data/archive";
import ArchiveDetail from "@/components/ArchiveDetail";

const COPIES = 3;
const VOL_COUNT = ARCHIVE_VOLUMES.length;
const TOTAL = VOL_COUNT * COPIES; // 24

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function rel(i: number, s: number): number {
  let d = i - s;
  d = mod(d + TOTAL / 2, TOTAL) - TOTAL / 2;
  return d;
}

function smoothstep(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function bridgeB(r: number): number {
  if (Math.abs(r) >= 1) return Math.sign(r) * 0.5;
  return (r + Math.sin(Math.PI * r) / Math.PI) / 2;
}

function offsetF(r: number, ws: number, d: number, gap: number): number {
  return r * (ws + gap) + (d - ws + gap * 1.6) * bridgeB(r);
}

function wrapCoverTitle(text: string): string[] {
  const words = text.split(" ");
  if (words.length <= 2) return words;
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export default function ArchiveHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const probeRef = useRef<HTMLDivElement | null>(null);
  const shelfRef = useRef<HTMLDivElement | null>(null);
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const playBtnRef = useRef<HTMLButtonElement | null>(null);

  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const indicatorRef = useRef<HTMLDivElement | null>(null);

  const capLine1Ref = useRef<HTMLDivElement | null>(null);
  const capLine2Ref = useRef<HTMLDivElement | null>(null);
  const capLine3Ref = useRef<HTMLDivElement | null>(null);

  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState<ArchiveCategory>("all");
  const [detailState, setDetailState] = useState<{
    volume: ArchiveVolume | null;
    originRect: DOMRect | null;
  }>({ volume: null, originRect: null });
  const [prefersReduced, setPrefersReduced] = useState(false);

  const activeVolume = ARCHIVE_VOLUMES[activeIndex];
  const isDetailOpen = Boolean(detailState.volume);

  const shelfItems = useMemo(
    () =>
      Array.from({ length: TOTAL }, (_, slot) => ({
        slot,
        volIndex: slot % VOL_COUNT,
        volume: ARCHIVE_VOLUMES[slot % VOL_COUNT],
      })),
    []
  );

  // High-frequency animation refs (never trigger React re-renders)
  const animRef = useRef({
    s: 0,
    T: 0,
    hoverSlot: -1,
    lifts: new Float32Array(TOTAL),
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartT: 0,
    H: 400,
    W: 1200,
    ws: 68,
    d: 210,
    gap: 6,
    lastActiveVol: 0,
    lastDir: 1,
    isDetailOpen: false,
    prefersReduced: false,
    // Cursor state
    cx: -200,
    cy: -200,
    tx: -200,
    ty: -200,
    cursorVisible: false,
    cursorMode: "default" as "default" | "open" | "spine" | "btn",
  });

  useEffect(() => {
    animRef.current.isDetailOpen = isDetailOpen;
  }, [isDetailOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setPrefersReduced(mq.matches);
      animRef.current.prefersReduced = mq.matches;
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Measure shelf dimensions
  const measureGeometry = useCallback(() => {
    const probe = probeRef.current;
    const stage = stageRef.current;
    const shelf = shelfRef.current;
    if (!probe || !stage || !shelf) return;

    const H = probe.getBoundingClientRect().height || 360;
    const W = shelf.getBoundingClientRect().width || window.innerWidth;
    const ws = (H * 142) / 840;
    const d = (H * 474) / 900;
    const gap = Math.max(4, H * 0.016);

    const st = animRef.current;
    st.H = H;
    st.W = W;
    st.ws = ws;
    st.d = d;
    st.gap = gap;

    stage.style.setProperty("--ws", `${ws.toFixed(2)}px`);
    stage.style.setProperty("--d", `${d.toFixed(2)}px`);
  }, []);

  // Slide cobalt indicator behind active tab
  const syncTabIndicator = useCallback(() => {
    const container = tabsContainerRef.current;
    const indicator = indicatorRef.current;
    const btn = tabBtnRefs.current[selectedFilter];
    if (!container || !indicator || !btn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const x = bRect.left - cRect.left;
    const w = bRect.width;

    indicator.style.transform = `translate3d(${x}px, 0, 0)`;
    indicator.style.width = `${w}px`;
  }, [selectedFilter]);

  useLayoutEffect(() => {
    syncTabIndicator();
  }, [syncTabIndicator]);

  // Animate caption mask-slide via Web Animations API
  const animateCaption = useCallback((dir: number) => {
    if (animRef.current.prefersReduced) return;
    const fromY = dir >= 0 ? "105%" : "-105%";
    [capLine1Ref.current, capLine2Ref.current, capLine3Ref.current].forEach(
      (el, idx) => {
        if (!el || typeof el.animate !== "function") return;
        el.animate(
          [{ transform: `translateY(${fromY})` }, { transform: "translateY(0%)" }],
          {
            duration: 650,
            delay: idx * 45,
            easing: "cubic-bezier(.2,.8,.2,1)",
            fill: "both",
          }
        );
      }
    );
  }, []);

  // Rotate shelf to shortest modular path for a given slot or target
  const goToSlot = useCallback((slotIndex: number) => {
    const st = animRef.current;
    const delta = rel(slotIndex, st.s);
    st.T = st.s + delta;
  }, []);

  const stepBy = useCallback((delta: number) => {
    const st = animRef.current;
    st.T = Math.round(st.T) + delta;
  }, []);

  const handleFilterClick = useCallback(
    (category: ArchiveCategory) => {
      setSelectedFilter(category);
      if (category === "all") return;

      const st = animRef.current;
      let bestSlot = -1;
      let bestDist = Infinity;
      for (let i = 0; i < TOTAL; i++) {
        if (ARCHIVE_VOLUMES[i % VOL_COUNT].category === category) {
          const dist = Math.abs(rel(i, st.s));
          if (dist < bestDist) {
            bestDist = dist;
            bestSlot = i;
          }
        }
      }
      if (bestSlot >= 0) {
        goToSlot(bestSlot);
      }
    },
    [goToSlot]
  );

  const openActiveVolume = useCallback(() => {
    const st = animRef.current;
    const activeSlot = mod(Math.round(st.s), TOTAL);
    const cvEl = coverRefs.current[activeSlot];
    const rect = cvEl ? cvEl.getBoundingClientRect() : null;
    const vol = ARCHIVE_VOLUMES[activeSlot % VOL_COUNT];
    setDetailState({ volume: vol, originRect: rect });
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailState({ volume: null, originRect: null });
  }, []);

  const handleNextDetail = useCallback(() => {
    const st = animRef.current;
    const nextSlot = mod(Math.round(st.T) + 1, TOTAL);
    st.T = Math.round(st.T) + 1;
    st.s = st.T;
    const nextVolIdx = nextSlot % VOL_COUNT;
    setActiveIndex(nextVolIdx);
    const cvEl = coverRefs.current[nextSlot];
    setDetailState({
      volume: ARCHIVE_VOLUMES[nextVolIdx],
      originRect: cvEl ? cvEl.getBoundingClientRect() : null,
    });
  }, []);

  // Main 3D shelf + custom cursor RAF loop
  useEffect(() => {
    measureGeometry();
    syncTabIndicator();

    const handleResize = () => {
      measureGeometry();
      syncTabIndicator();
    };
    window.addEventListener("resize", handleResize);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measureGeometry();
            syncTabIndicator();
          })
        : null;
    if (resizeObserver) {
      if (tabsContainerRef.current) resizeObserver.observe(tabsContainerRef.current);
      if (shelfRef.current) resizeObserver.observe(shelfRef.current);
    }

    // Ensure tabs measure cleanly after webfonts settle
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureGeometry();
        syncTabIndicator();
      });
    }

    const canCustomCursor = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    let rafId = 0;

    const frame = () => {
      const st = animRef.current;

      // Damping toward target shelf position
      if (st.prefersReduced) {
        st.s = st.T;
        st.tiltX = 0;
        st.tiltY = 0;
      } else {
        const lerpRate = st.dragging ? 0.24 : 0.095;
        st.s += (st.T - st.s) * lerpRate;
        if (Math.abs(st.T - st.s) < 0.0004 && !st.dragging) {
          st.s = st.T;
        }
        st.tiltX += (st.targetTiltX - st.tiltX) * 0.1;
        st.tiltY += (st.targetTiltY - st.tiltY) * 0.1;
      }

      // Sync caption & active index when snapped center crosses a new volume
      const nearestSlot = mod(Math.round(st.s), TOTAL);
      const nearestVol = nearestSlot % VOL_COUNT;
      if (nearestVol !== st.lastActiveVol) {
        const dir = st.T >= st.s ? 1 : -1;
        st.lastActiveVol = nearestVol;
        st.lastDir = dir;
        setActiveIndex(nearestVol);
        animateCaption(dir);
      }

      const { H, W, ws, d, gap } = st;
      const maxVisibleX = W / 2 + d * 1.5;

      // Update every 3D tape slot
      for (let i = 0; i < TOTAL; i++) {
        const tape = tapeRefs.current[i];
        const sp = spineRefs.current[i];
        const cv = coverRefs.current[i];
        if (!tape) continue;

        const r = rel(i, st.s);
        const x = offsetF(r, ws, d, gap);

        if (Math.abs(x) > maxVisibleX) {
          tape.style.visibility = "hidden";
          continue;
        }

        tape.style.visibility = "visible";

        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const targetLift =
          st.hoverSlot === i && Math.abs(r) > 0.35 && !st.dragging ? 1 : 0;
        st.lifts[i] += (targetLift - st.lifts[i]) * (st.prefersReduced ? 1 : 0.16);

        const rotY = -90 * o + st.tiltY * o;
        const rotX = st.tiltX * o;
        const rotZ = -4.5 * o;
        const z = o * H * 0.2;
        const y = -o * H * 0.025 - st.lifts[i] * H * 0.045;

        tape.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
          2
        )}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(3)}deg) rotateX(${rotX.toFixed(
          3
        )}deg) rotateZ(${rotZ.toFixed(3)}deg)`;

        tape.style.zIndex = String(Math.round(100 - Math.abs(r) * 10));

        if (sp) {
          sp.style.setProperty("--shade", (o * 0.55).toFixed(3));
        }
        if (cv) {
          cv.style.setProperty("--shade", ((1 - o) * 0.5).toFixed(3));
        }
      }

      // Position cobalt play/open button seated at lower-left of the open center cover
      const playBtn = playBtnRef.current;
      if (playBtn) {
        const settle = Math.max(0, 1 - Math.abs(st.s - Math.round(st.s)) * 4.2);
        const show = !st.dragging && !st.isDetailOpen && settle > 0.15;
        playBtn.style.opacity = show ? settle.toFixed(3) : "0";
        playBtn.style.transform = `translate3d(${(-d / 2 - 4).toFixed(
          1
        )}px, ${(H * 0.33).toFixed(1)}px, 0) scale(${(
          0.75 +
          0.25 * settle
        ).toFixed(3)})`;
        playBtn.style.pointerEvents = show ? "auto" : "none";
      }

      // Custom magnetic circle cursor (desktop fine pointer only)
      if (canCustomCursor) {
        st.cx += (st.tx - st.cx) * 0.16;
        st.cy += (st.ty - st.cy) * 0.16;

        const ring = cursorRingRef.current;
        const dot = cursorDotRef.current;
        if (ring && dot) {
          const mode = st.cursorMode;
          const vis = st.cursorVisible ? "1" : "0";
          const scale =
            mode === "open"
              ? 1.75
              : mode === "spine"
                ? 0.72
                : mode === "btn"
                  ? 0.55
                  : 1;

          ring.style.opacity = vis;
          ring.style.transform = `translate3d(${(st.cx - 29).toFixed(
            1
          )}px, ${(st.cy - 29).toFixed(1)}px, 0) scale(${scale})`;
          ring.style.backgroundColor =
            mode === "open" ? "#1F3FB0" : "transparent";
          ring.style.borderColor =
            mode === "open" ? "#1F3FB0" : "rgba(20,20,20,0.9)";

          const labelEl = ring.firstElementChild as HTMLElement | null;
          if (labelEl) {
            labelEl.style.opacity = mode === "open" ? "1" : "0";
          }

          dot.style.opacity =
            st.cursorVisible && mode !== "btn" && mode !== "open" ? "1" : "0";
          dot.style.transform = `translate3d(${(st.tx - 3).toFixed(
            1
          )}px, ${(st.ty - 3).toFixed(1)}px, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
    };
  }, [animateCaption, measureGeometry, syncTabIndicator]);

  // Horizontal-only wheel listener on shelf (lets vertical page scroll pass untouched)
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;

    const handleWheel = (e: WheelEvent) => {
      if (animRef.current.isDetailOpen) return;
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!isHorizontal && !e.shiftKey) return;

      e.preventDefault();
      const delta = isHorizontal ? e.deltaX : e.deltaY;
      animRef.current.T += delta * 0.0042;
    };

    shelf.addEventListener("wheel", handleWheel, { passive: false });
    return () => shelf.removeEventListener("wheel", handleWheel);
  }, []);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (animRef.current.isDetailOpen) return;
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "Enter" && document.activeElement === heroRef.current) {
        e.preventDefault();
        openActiveVolume();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openActiveVolume, stepBy]);

  // Global cursor tracking while over hero or detail modal
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const handleMove = (e: PointerEvent) => {
      const st = animRef.current;
      st.tx = e.clientX;
      st.ty = e.clientY;

      const target = e.target as HTMLElement | null;
      const insideHero = heroRef.current?.contains(target) ?? false;
      const insideDetail = Boolean(target?.closest('[role="dialog"]'));
      st.cursorVisible = insideHero || insideDetail;

      if (!st.cursorVisible) {
        st.cursorMode = "default";
        return;
      }

      if (target?.closest('[data-cursor="btn"], a, button')) {
        st.cursorMode = "btn";
        return;
      }

      const tapeEl = target?.closest("[data-slot]") as HTMLElement | null;
      if (tapeEl) {
        const slot = Number(tapeEl.dataset.slot);
        const r = Math.abs(rel(slot, st.s));
        st.cursorMode = r < 0.35 ? "open" : "spine";
        return;
      }

      st.cursorMode = "default";
    };

    const handleLeave = () => {
      animRef.current.cursorVisible = false;
    };

    window.addEventListener("pointermove", handleMove);
    document.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  // Shelf pointer drag & cover tilt handlers
  const handleShelfPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    const st = animRef.current;
    st.dragging = true;
    st.dragMoved = false;
    st.dragStartX = e.clientX;
    st.dragStartT = st.T;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleShelfPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = animRef.current;
    if (st.dragging) {
      const dx = e.clientX - st.dragStartX;
      if (Math.abs(dx) > 5) st.dragMoved = true;
      st.T = st.dragStartT - dx / Math.max(90, st.ws * 1.45);
      return;
    }

    // Center cover tilt based on pointer relative to shelf center
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    st.targetTiltY = Math.max(-9, Math.min(9, nx * 9));
    st.targetTiltX = Math.max(-6, Math.min(6, -ny * 6));
  };

  const handleShelfPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = animRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    st.T = Math.round(st.T);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleShelfPointerLeave = () => {
    const st = animRef.current;
    st.hoverSlot = -1;
    st.targetTiltX = 0;
    st.targetTiltY = 0;
  };

  const handleTapeClick = (slot: number) => {
    const st = animRef.current;
    if (st.dragMoved) {
      st.dragMoved = false;
      return;
    }
    const r = Math.abs(rel(slot, st.s));
    if (r < 0.35) {
      openActiveVolume();
    } else {
      goToSlot(slot);
    }
  };

  return (
    <>
      <section
        ref={heroRef}
        tabIndex={-1}
        aria-label="SERIF & RULE Interactive Archive"
        className="archive-hero archive-cursor-hide relative h-[100svh] w-full overflow-hidden bg-[#EDEBE6] select-none outline-none"
      >
        {/* Invisible height probe for exact CSS clamp(--H) measurement */}
        <div
          ref={probeRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 h-[var(--H)] w-px"
        />

        {/* Top Header Bar */}
        <header className="absolute inset-x-0 top-0 z-20 grid h-[84px] grid-cols-[1fr_auto_1fr] items-center px-8 max-md:h-[64px] max-md:px-4">
          <div className="justify-self-start">
            <a
              href="mailto:hello@serifandrule.com"
              data-cursor="btn"
              className="box lbl text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#EDEBE6]"
            >
              INQUIRE
            </a>
          </div>

          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleFilterClick("all");
              goToSlot(0);
            }}
            data-cursor="btn"
            className="flex flex-col items-center justify-center text-center text-[#1F3FB0]"
          >
            <span className="font-serif text-[22px] font-medium leading-none tracking-[0.04em] max-md:text-[19px]">
              SERIF &amp; RULE
            </span>
            <span className="mt-1 font-sans text-[9px] font-semibold uppercase leading-none tracking-[0.28em] max-md:text-[8px]">
              BRAND / UI &amp; UX / WEB
            </span>
          </a>

          <div className="hidden justify-self-end md:block">
            <span className="lbl text-[#141414]">MUMBAI / EST. 2026</span>
          </div>
        </header>

        {/* Filter Tabs Bar */}
        <nav
          aria-label="Filter archive by discipline"
          className="absolute left-1/2 top-[calc(50%-var(--H)/2-86px)] z-20 -translate-x-1/2 max-md:top-[calc(50%-var(--H)/2-62px)]"
        >
          <div
            ref={tabsContainerRef}
            className="relative flex items-center"
            role="tablist"
          >
            {/* Sliding Cobalt Indicator */}
            <div
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 h-[23px] bg-[#1F3FB0] transition-[transform,width] duration-[600ms] ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ width: 42, transform: "translate3d(0,0,0)" }}
            />

            {ARCHIVE_FILTERS.map((filter) => {
              const isSelected = selectedFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  ref={(el) => {
                    tabBtnRefs.current[filter.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-cursor="btn"
                  onClick={() => handleFilterClick(filter.id)}
                  className={`lbl relative z-10 -ml-px flex h-[23px] cursor-pointer items-center justify-center whitespace-nowrap rounded-none border border-[rgba(20,20,20,0.9)] px-[11px] transition-colors duration-300 first:ml-0 max-md:px-[8px] max-md:text-[9.5px] ${
                    isSelected
                      ? "bg-transparent text-white"
                      : "bg-transparent text-[#141414] hover:bg-[#141414]/5"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* 3D Spine-to-Cover Shelf */}
        <div
          ref={shelfRef}
          onPointerDown={handleShelfPointerDown}
          onPointerMove={handleShelfPointerMove}
          onPointerUp={handleShelfPointerUp}
          onPointerCancel={handleShelfPointerUp}
          onPointerLeave={handleShelfPointerLeave}
          className="relative z-10 flex h-full w-full touch-pan-y items-center justify-center"
        >
          <div
            ref={stageRef}
            className="archive-stage relative h-full w-full"
          >
            {shelfItems.map(({ slot, volume }) => {
              const coverLines = wrapCoverTitle(volume.title);
              return (
                <div
                  key={slot}
                  ref={(el) => {
                    tapeRefs.current[slot] = el;
                  }}
                  data-slot={slot}
                  onPointerEnter={() => {
                    animRef.current.hoverSlot = slot;
                  }}
                  onClick={() => handleTapeClick(slot)}
                  className="tape"
                >
                  {/* Spine Face */}
                  <div
                    ref={(el) => {
                      spineRefs.current[slot] = el;
                    }}
                    className="tape-face sp"
                    style={{
                      backgroundColor: volume.spineBg,
                      color: volume.spineInk,
                    }}
                  >
                    {volume.spineImage ? (
                      <img
                        src={volume.spineImage}
                        alt={`${volume.title} spine`}
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-between border-x border-white/10 py-3">
                        <span className="font-sans text-[9px] font-semibold tracking-[0.14em] opacity-80">
                          {volume.vol}
                        </span>
                        <div className="flex flex-1 items-center justify-center overflow-hidden py-2">
                          <span className="rotate-180 whitespace-nowrap font-sans text-[9.5px] font-semibold uppercase tracking-[0.14em] [writing-mode:vertical-rl]">
                            {volume.title}
                          </span>
                        </div>
                        <span className="h-px w-[55%] bg-current opacity-30" />
                        <span className="pt-2 font-sans text-[8px] font-semibold tracking-[0.1em] opacity-70">
                          {volume.year}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Cover Face */}
                  <div
                    ref={(el) => {
                      coverRefs.current[slot] = el;
                    }}
                    className="tape-face cv"
                    style={{
                      backgroundColor: volume.coverBg,
                      color: volume.coverAccent,
                    }}
                  >
                    {volume.coverImage ? (
                      <img
                        src={volume.coverImage}
                        alt={`${volume.title} cover`}
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-[7%]">
                        <div className="flex h-full w-full flex-col justify-between border border-current/30 p-[8%]">
                          <div className="flex items-center justify-between border-b border-current/25 pb-2 font-sans text-[8px] font-semibold uppercase tracking-[0.16em]">
                            <span>VOL. {volume.vol}</span>
                            <span>{volume.year}</span>
                          </div>

                          <div className="relative my-2 flex flex-1 flex-col items-center justify-center text-center">
                            <span className="font-serif text-[clamp(30px,4.5vw,58px)] font-normal leading-[0.9] tracking-[-0.04em]">
                              {volume.monogram}
                            </span>
                            <div className="mt-3 space-y-0.5">
                              {coverLines.map((line, i) => (
                                <span
                                  key={i}
                                  className="block font-serif text-[clamp(9px,1vw,12px)] uppercase leading-[1.15] tracking-[0.06em]"
                                >
                                  {line}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-current/25 pt-2 font-sans text-[7px] font-semibold uppercase tracking-[0.16em] opacity-80">
                            <span>{volume.categoryLabel}</span>
                            <span>S&amp;R</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Floating Cobalt Play/Open Circle seated on lower-left of center cover */}
            <button
              ref={playBtnRef}
              type="button"
              onClick={openActiveVolume}
              data-cursor="btn"
              aria-label={`Open ${activeVolume.title}`}
              className="absolute left-1/2 top-1/2 z-[150] -ml-[21px] -mt-[21px] flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-full bg-[#1F3FB0] text-white transition-colors duration-200 hover:bg-[#141414]"
              style={{ opacity: 0 }}
            >
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Mask-Slide Caption Stack */}
        <div className="absolute inset-x-0 top-[calc(50%+var(--H)/2+30px)] z-20 flex items-center justify-center gap-6 px-4 max-md:gap-3">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            data-cursor="btn"
            aria-label="Previous volume"
            className="flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-none border border-[rgba(20,20,20,0.9)] bg-transparent text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#EDEBE6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          <div className="flex min-w-[220px] max-w-[440px] flex-col items-center text-center max-md:min-w-0 max-md:flex-1">
            <div className="overflow-hidden pb-0.5">
              <div
                ref={capLine1Ref}
                className="font-serif text-[31px] font-normal leading-[1.1] tracking-[-0.01em] text-[#141414] max-md:text-[24px]"
              >
                {activeVolume.title}
              </div>
            </div>
            <div className="mt-1.5 overflow-hidden">
              <div
                ref={capLine2Ref}
                className="font-sans text-[10.5px] font-medium uppercase leading-none tracking-[0.09em] text-[#1F3FB0] max-md:text-[9.5px]"
              >
                {activeVolume.sub}
              </div>
            </div>
            <div className="mt-1.5 overflow-hidden">
              <div
                ref={capLine3Ref}
                className="font-sans text-[11px] font-medium uppercase leading-none tracking-[0.08em] text-[#6D6A63]"
              >
                VOL. {activeVolume.vol} / {activeVolume.year}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => stepBy(1)}
            data-cursor="btn"
            aria-label="Next volume"
            className="flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-none border border-[rgba(20,20,20,0.9)] bg-transparent text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#EDEBE6]"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Bottom Hero Footer Bar */}
        <footer className="absolute bottom-6 left-8 right-8 z-20 flex items-center justify-between max-md:bottom-4 max-md:left-4 max-md:right-4">
          <span className="lbl text-[#141414]">© 2026 Serif &amp; Rule</span>
          <div className="flex items-center gap-2 lbl text-[#141414]">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              data-cursor="btn"
              className="transition-colors duration-200 hover:text-[#1F3FB0]"
            >
              IG
            </a>
            <span className="opacity-45">/</span>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              data-cursor="btn"
              className="transition-colors duration-200 hover:text-[#1F3FB0]"
            >
              LI
            </a>
            <span className="opacity-45">/</span>
            <a
              href="mailto:hello@serifandrule.com"
              data-cursor="btn"
              className="transition-colors duration-200 hover:text-[#1F3FB0]"
            >
              MAIL
            </a>
          </div>
        </footer>
      </section>

      {/* Detail Sheet Modal (clip-path expansion + SVG ink-bleed reveal) */}
      <ArchiveDetail
        volume={detailState.volume}
        originRect={detailState.originRect}
        onClose={handleCloseDetail}
        onNext={handleNextDetail}
        prefersReduced={prefersReduced}
      />

      {/* Custom Magnetic Circle Cursor (Desktop fine pointer only) */}
      <div
        ref={cursorRingRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[80] hidden h-[58px] w-[58px] items-center justify-center rounded-full border border-[rgba(20,20,20,0.9)] transition-[background-color,border-color,opacity] duration-200 lg:flex"
        style={{ opacity: 0 }}
      >
        <span
          className="font-sans text-[6.5px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-white text-center transition-opacity duration-150"
          style={{ opacity: 0 }}
        >
          OPEN
          <br />
          VIEW
        </span>
      </div>
      <div
        ref={cursorDotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[80] hidden h-[6px] w-[6px] rounded-full bg-[#141414] transition-opacity duration-150 lg:block"
        style={{ opacity: 0 }}
      />
    </>
  );
}
