"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import {
  CAPABILITY_PILLARS,
  PRACTICE_SECTION,
  type CapabilityPillar,
} from "@/data/site";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

function PillarVisualFrame({
  pillar,
  aspectClass = "h-full w-full",
}: {
  pillar: CapabilityPillar;
  aspectClass?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-none border border-[#D8D4CC] bg-[#EFECE6] ${aspectClass}`}
    >
      {pillar.image ? (
        <Image
          src={pillar.image}
          alt={pillar.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#D8D4CC] pb-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
            <span>FIG. {pillar.number}</span>
            <span>/images/pillar-{pillar.number}.jpg</span>
          </div>

          {/* Minimalist Architectural Framing Motif */}
          <div className="relative my-5 flex flex-1 items-center justify-center border border-[#D8D4CC]/80 bg-[#F7F5F0]/40">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#D8D4CC]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#D8D4CC]/55"
            />
            <div className="relative z-10 border border-[#D8D4CC] bg-[#EFECE6] px-5 py-4 text-center">
              <span className="block font-serif text-[32px] leading-none tracking-[-0.02em] text-[#111111] sm:text-[40px]">
                {pillar.number}
              </span>
              <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A55]">
                PORTRAIT VISUAL
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#D8D4CC] pt-3 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5C5A55]">
            <span className="truncate">{pillar.caption}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CapabilitiesAccordion() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="practice"
      className="w-full scroll-mt-[68px] border-b border-[#D8D4CC] bg-[#F7F5F0]"
    >
      {/* Oversized Bleeding Section Header */}
      <div className="w-full overflow-hidden border-b border-[#D8D4CC] pb-3 pt-10 sm:pb-5 sm:pt-14">
        <div className="mx-auto mb-3 flex max-w-[1440px] items-center justify-between px-5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55] sm:px-8 lg:px-12">
          <span>{PRACTICE_SECTION.eyebrowLeft}</span>
          <span className="hidden sm:inline">{PRACTICE_SECTION.eyebrowRight}</span>
        </div>

        <div className="overflow-hidden">
          <motion.h2
            initial={{ y: "20%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="-mx-[0.04em] select-none whitespace-nowrap text-center font-serif text-[clamp(4.1rem,17.2vw,18rem)] font-normal uppercase leading-[0.86] tracking-[-0.03em] text-[#111111]"
          >
            {PRACTICE_SECTION.heading}
          </motion.h2>
        </div>
      </div>

      {/* Desktop 3-Panel Horizontal Accordion */}
      <div className="hidden h-[640px] min-h-[620px] w-full divide-x divide-[#D8D4CC] lg:flex">
        {CAPABILITY_PILLARS.map((pillar, index) => {
          const isActive = activeIndex === index;

          return (
            <div
              key={pillar.id}
              className={`relative min-w-[84px] basis-[84px] overflow-hidden transition-[flex-grow,background-color] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? "shrink grow bg-[#F7F5F0]"
                  : "group shrink-0 grow-0 cursor-pointer bg-[#F7F5F0] hover:bg-[#EFECE6]"
              }`}
            >
              {isActive ? (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={pillar.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{
                      duration: 0.42,
                      delay: 0.2,
                      ease: EDITORIAL_EASE,
                    }}
                    className="flex h-full w-full min-w-[740px] xl:min-w-[860px]"
                  >
                    {/* Left Copy Column */}
                    <div className="flex flex-1 flex-col justify-between p-9 pr-8 xl:p-12 xl:pr-12">
                      <span className="font-mono text-[clamp(3.5rem,5.2vw,5rem)] font-normal leading-none tracking-[-0.05em] text-[#111111]">
                        {pillar.number}
                      </span>

                      <div className="max-w-[420px]">
                        <h3 className="font-sans text-[22px] font-medium uppercase leading-[1.12] tracking-[-0.02em] text-[#111111] xl:text-[26px]">
                          {pillar.title}
                        </h3>
                        <p className="mt-4 max-w-[400px] font-sans text-[15px] leading-[1.6] text-[#5C5A55]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>

                    {/* Right Portrait Visual Frame */}
                    <div className="h-full w-[48%] shrink-0 p-6 pl-0 xl:p-8 xl:pl-0">
                      <PillarVisualFrame pillar={pillar} />
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-expanded={false}
                  aria-label={`Expand ${pillar.number} ${pillar.title}`}
                  className="flex h-full w-full cursor-pointer flex-col items-center justify-between px-0 py-9 text-left focus:outline-none focus-visible:bg-[#EFECE6]"
                >
                  <span className="font-mono text-[13px] tracking-[0.08em] text-[#111111]/35 transition-colors duration-300 group-hover:text-[#111111]">
                    {pillar.number}
                  </span>

                  <span className="rotate-180 whitespace-nowrap font-sans text-[12.5px] font-medium uppercase tracking-[0.12em] text-[#111111]/40 transition-colors duration-300 [writing-mode:vertical-rl] group-hover:text-[#111111]">
                    {pillar.title}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet Vertical Interactive Accordion */}
      <div className="divide-y divide-[#D8D4CC] lg:hidden">
        {CAPABILITY_PILLARS.map((pillar, index) => {
          const isActive = activeIndex === index;

          return (
            <div key={pillar.id} className="bg-[#F7F5F0]">
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-expanded={isActive}
                className="flex w-full items-center justify-between gap-4 px-5 py-6 text-left transition-colors duration-200 hover:bg-[#EFECE6] sm:px-8"
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className={`font-mono text-[13px] tracking-[0.08em] transition-colors duration-200 ${
                      isActive ? "text-[#111111]" : "text-[#111111]/40"
                    }`}
                  >
                    {pillar.number}
                  </span>
                  <h3
                    className={`font-sans text-[17px] font-medium uppercase leading-[1.2] tracking-[-0.015em] transition-colors duration-200 sm:text-[19px] ${
                      isActive ? "text-[#111111]" : "text-[#5C5A55]"
                    }`}
                  >
                    {pillar.title}
                  </h3>
                </div>

                <span className="shrink-0 text-[#111111]">
                  {isActive ? (
                    <Minus className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-7 sm:px-8 sm:pb-9">
                      <p className="mb-6 max-w-[520px] font-sans text-[15px] leading-[1.6] text-[#5C5A55]">
                        {pillar.description}
                      </p>
                      <PillarVisualFrame
                        pillar={pillar}
                        aspectClass="aspect-[4/3] w-full"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
