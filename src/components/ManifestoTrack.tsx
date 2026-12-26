"use client";

import { useEffect, useRef } from "react";

interface ManifestoTrackProps {
  prefersReduced: boolean;
}

interface ManifestoWord {
  text: string;
  italic?: boolean;
  underline?: boolean;
  accentPeriod?: boolean;
}

const MANIFESTO_WORDS: ManifestoWord[] = [
  { text: "Designing" },
  { text: "interfaces" },
  { text: "that" },
  { text: "hold", italic: true, underline: true },
  { text: "attention.", italic: true, underline: true },
  { text: "Crafting" },
  { text: "Shopify", italic: true },
  { text: "storefronts,", italic: true },
  { text: "custom", italic: true },
  { text: "web", italic: true },
  { text: "architecture,", italic: true },
  { text: "and" },
  { text: "editorial", italic: true },
  { text: "brand", italic: true },
  { text: "systems", italic: true },
  { text: "that" },
  { text: "turn" },
  { text: "visitors" },
  { text: "into" },
  { text: "customers" },
  { text: "through" },
  { text: "typography," },
  { text: "craft," },
  { text: "and" },
  { text: "engineering.", accentPeriod: true },
];

const CAPABILITIES = [
  { index: "01", label: "Shopify OS 2.0" },
  { index: "02", label: "Next.js & Vercel" },
  { index: "03", label: "Brand Direction" },
] as const;

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function damp(cur: number, target: number, lambda: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

function renderWordText(word: ManifestoWord) {
  if (word.accentPeriod) {
    return (
      <>
        {word.text.slice(0, -1)}
        <span className="text-[#0071E3]">.</span>
      </>
    );
  }
  return word.text;
}

export default function ManifestoTrack({ prefersReduced }: ManifestoTrackProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const underlineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const capRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (prefersReduced) return;

    const section = sectionRef.current;
    if (!section) return;

    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const computeRawMp = () => {
      const targetY = window.scrollY;
      const W = window.innerWidth;
      const mLen = Math.max(1, section.offsetHeight - window.innerHeight);
      const mTop = section.getBoundingClientRect().top + targetY;
      const entryLead = W < 768 ? window.innerHeight * 0.45 : 0;
      return clamp((targetY - (mTop - entryLead)) / (mLen + entryLead), 0, 1);
    };

    let mp = computeRawMp();
    let lastTime = 0;
    let lastPct = -1;
    let rafId = 0;
    const totalWords = MANIFESTO_WORDS.length;

    const tick = (now: number) => {
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const W = window.innerWidth;
      const isTouchLike = W < 768 || coarsePointer;
      const rawMp = computeRawMp();

      mp = damp(mp, rawMp, isTouchLike ? 12 : 10, dt);
      if (Math.abs(rawMp - mp) < 0.0002) mp = rawMp;

      const pct = Math.round(mp * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        if (pctRef.current) {
          pctRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
        }
      }

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${mp.toFixed(4)})`;
      }

      for (let i = 0; i < totalWords; i++) {
        const wEl = wordRefs.current[i];
        if (!wEl) continue;
        const wStart = 0.04 + (i / totalWords) * 0.72;
        const wEnd = wStart + 0.14;
        const q = smoothstep((mp - wStart) / (wEnd - wStart));
        wEl.style.opacity = (0.18 + 0.82 * q).toFixed(3);

        const uEl = underlineRefs.current[i];
        if (uEl) {
          uEl.style.transform = `scaleX(${q.toFixed(3)})`;
        }
      }

      for (let k = 0; k < CAPABILITIES.length; k++) {
        const cEl = capRefs.current[k];
        if (!cEl) continue;
        const cStart = 0.78 + k * 0.05;
        const cEnd = cStart + 0.12;
        const cq = smoothstep((mp - cStart) / (cEnd - cStart));
        cEl.style.opacity = (0.25 + 0.75 * cq).toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  if (prefersReduced) {
    return (
      <section
        id="manifesto"
        className="w-full border-y border-[#D2D2D7] bg-[#F5F5F7] px-6 py-20 sm:px-10 lg:px-16"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12">
          <div className="flex items-center justify-between border-b border-[#D2D2D7] pb-4">
            <span className="font-sans text-[12px] font-medium text-[#6E6E73]">
              Manifesto
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[12px] tabular-nums text-[#6E6E73]">
                100%
              </span>
              <span className="block h-[1.5px] w-[64px] bg-[#D2D2D7]">
                <span className="block h-full w-full bg-[#1D1D1F]" />
              </span>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[980px]">
            <p className="text-left font-serif text-[clamp(1.9rem,8.4vw,2.75rem)] font-normal leading-[1.15] tracking-[-0.02em] text-[#1D1D1F] sm:text-center md:text-[clamp(2.4rem,4.6vw,4.1rem)] md:leading-[1.16]">
              {MANIFESTO_WORDS.map((word, i) => (
                <span key={`${word.text}-${i}`}>
                  {word.underline ? (
                    <span className="relative inline-block italic">
                      <span>{renderWordText(word)}</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-[0.04em] h-px bg-[#0071E3]"
                      />
                    </span>
                  ) : (
                    <span className={word.italic ? "italic" : undefined}>
                      {renderWordText(word)}
                    </span>
                  )}
                  {i < MANIFESTO_WORDS.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-[#D2D2D7] pt-4 max-sm:grid-cols-1 max-sm:gap-2">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="flex items-center gap-2.5 text-[13px] font-medium text-[#1D1D1F]"
              >
                <span className="font-mono text-[12px] font-normal text-[#86868B]">
                  {cap.index}
                </span>
                <span className="font-sans">{cap.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="relative h-[290vh] w-full border-y border-[#D2D2D7] bg-[#F5F5F7] max-md:h-[250vh]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-6 pb-10 pt-[96px] max-md:justify-start max-md:pb-7 max-md:pt-[80px] sm:px-10 lg:px-16">
        {/* Top Header Strip */}
        <div className="flex items-center justify-between border-b border-[#D2D2D7] pb-4">
          <span className="font-sans text-[12px] font-medium text-[#6E6E73]">
            Manifesto
          </span>
          <div className="flex items-center gap-3">
            <span
              ref={pctRef}
              className="font-mono text-[12px] tabular-nums text-[#6E6E73]"
            >
              00%
            </span>
            <span className="block h-[1.5px] w-[64px] bg-[#D2D2D7]">
              <span
                ref={barRef}
                className="block h-full w-full origin-left bg-[#1D1D1F] will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
          </div>
        </div>

        {/* Centered Progressive Word Illumination Copy */}
        <div className="mx-auto w-full max-w-[980px] max-md:mt-7 md:my-auto">
          <p className="text-left font-serif text-[clamp(1.9rem,8.4vw,2.75rem)] font-normal leading-[1.15] tracking-[-0.02em] text-[#1D1D1F] sm:text-center md:text-[clamp(2.4rem,4.6vw,4.1rem)] md:leading-[1.16]">
            {MANIFESTO_WORDS.map((word, i) => (
              <span key={`${word.text}-${i}`}>
                <span
                  ref={(el) => {
                    wordRefs.current[i] = el;
                  }}
                  data-manifesto-word={i}
                  className={`transition-none ${
                    word.underline
                      ? "relative inline-block italic"
                      : word.italic
                        ? "italic"
                        : ""
                  }`}
                  style={{ opacity: 0.18 }}
                >
                  {renderWordText(word)}
                  {word.underline && (
                    <span
                      ref={(el) => {
                        underlineRefs.current[i] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-[0.04em] h-px origin-left bg-[#0071E3] will-change-transform"
                      style={{ transform: "scaleX(0)" }}
                    />
                  )}
                </span>
                {i < MANIFESTO_WORDS.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </div>

        {/* Bottom Capability Strip */}
        <div className="grid grid-cols-3 gap-3 border-t border-[#D2D2D7] pt-4 max-md:mt-9 max-sm:grid-cols-1 max-sm:gap-2">
          {CAPABILITIES.map((cap, k) => (
            <div
              key={cap.index}
              ref={(el) => {
                capRefs.current[k] = el;
              }}
              data-manifesto-cap={cap.index}
              className="flex items-center gap-2.5 text-[13px] font-medium text-[#1D1D1F]"
              style={{ opacity: 0.25 }}
            >
              <span className="font-mono text-[12px] font-normal text-[#86868B]">
                {cap.index}
              </span>
              <span className="font-sans">{cap.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
