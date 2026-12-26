"use client";

import { useEffect, useRef } from "react";
import { TransitionLink } from "@/components/PageTransition";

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
  const actionRef = useRef<HTMLDivElement | null>(null);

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

      if (actionRef.current) {
        const aq = smoothstep((mp - 0.78) / 0.16);
        actionRef.current.style.opacity = aq.toFixed(3);
        actionRef.current.style.transform = `translate3d(0, ${(
          (1 - aq) *
          10
        ).toFixed(1)}px, 0)`;
        actionRef.current.style.pointerEvents = aq > 0.5 ? "auto" : "none";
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
        className="w-full border-y border-[#D2D2D7] bg-[#F5F5F7] px-6 py-24 sm:px-10 lg:px-16"
      >
        <div className="mx-auto flex w-full max-w-[980px] flex-col items-center justify-center">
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

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5 font-sans text-[14px] font-medium">
            <TransitionLink
              href="/work"
              data-cursor="link"
              className="text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              View selected work &rarr;
            </TransitionLink>
            <span aria-hidden="true" className="text-[#D2D2D7]">
              /
            </span>
            <TransitionLink
              href="/pricing"
              data-cursor="link"
              className="text-[#0071E3] underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              See pricing &rarr;
            </TransitionLink>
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
      <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-[980px]">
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

          <div
            ref={actionRef}
            className="mt-10 flex flex-wrap items-center justify-center gap-5 font-sans text-[14px] font-medium will-change-[opacity,transform]"
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <TransitionLink
              href="/work"
              data-cursor="link"
              className="text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              View selected work &rarr;
            </TransitionLink>
            <span aria-hidden="true" className="text-[#D2D2D7]">
              /
            </span>
            <TransitionLink
              href="/pricing"
              data-cursor="link"
              className="text-[#0071E3] underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              See pricing &rarr;
            </TransitionLink>
          </div>
        </div>
      </div>
    </section>
  );
}
