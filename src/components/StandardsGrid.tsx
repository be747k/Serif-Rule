"use client";

import type { ComponentType } from "react";
import { motion } from "motion/react";
import {
  ArrowRightCircle,
  ArrowUpRight,
  BarChart3,
  FileText,
  Gauge,
  Layers,
  Search,
  Smartphone,
  Type,
} from "lucide-react";
import { BASELINE_STANDARDS, type StandardIconKey } from "@/data/site";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const STANDARD_ICONS: Record<
  StandardIconKey,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  smartphone: Smartphone,
  search: Search,
  gauge: Gauge,
  layers: Layers,
  type: Type,
  barChart: BarChart3,
  arrowRightCircle: ArrowRightCircle,
  fileText: FileText,
};

export default function StandardsGrid() {
  return (
    <section
      id="services"
      className="w-full scroll-mt-[68px] border-t border-[#D8D4CC] bg-[#F7F5F0] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Split Header */}
        <motion.div
          initial={{ y: 14 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="mb-12 grid grid-cols-1 gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-7">
            <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
              SERVICES &amp; STANDARDS
            </span>
            <h2 className="font-serif text-[clamp(2.4rem,4.8vw,4.25rem)] font-normal leading-[1.04] tracking-[-0.02em] text-[#111111]">
              No packages. No presets. Only what your business needs.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1.5">
            <p className="max-w-[440px] font-sans text-[15px] leading-[1.6] text-[#5C5A55] sm:text-[15.5px]">
              Shopify storefronts, B2B web builds, and monthly growth retainers
              are scoped individually around what the project actually needs.
              Nothing padded, nothing omitted.
            </p>
          </div>
        </motion.div>

        {/* 4x2 Hairline Standards Grid */}
        <div className="grid grid-cols-1 gap-px border border-[#D8D4CC] bg-[#D8D4CC] sm:grid-cols-2 lg:grid-cols-4">
          {BASELINE_STANDARDS.map((item, idx) => {
            const Icon = STANDARD_ICONS[item.icon];

            return (
              <motion.article
                key={item.index}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0 }}
                transition={{
                  duration: 0.5,
                  delay: (idx % 4) * 0.05,
                  ease: EDITORIAL_EASE,
                }}
                className="flex min-h-[210px] flex-col justify-between rounded-none bg-[#F7F5F0] p-6 transition-colors duration-200 hover:bg-[#EFECE6] sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.08em] text-[#5C5A55]">
                    {item.index}
                  </span>
                  <Icon
                    className="h-4 w-4 text-[#5C5A55]"
                    strokeWidth={1.25}
                  />
                </div>

                <div className="mt-8">
                  <h3 className="font-sans text-[15.5px] font-medium leading-[1.3] tracking-[-0.01em] text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 font-sans text-[13.5px] leading-[1.58] text-[#5C5A55]">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Hairline Footer Note */}
        <div className="flex flex-col items-start justify-between gap-3 border-x border-b border-[#D8D4CC] bg-[#F7F5F0] px-6 py-4 sm:flex-row sm:items-center sm:px-7">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5C5A55]">
            EVERY BUILD INCLUDES THIS
          </span>
          <a
            href="#contact"
            className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#111111] transition-opacity duration-200 hover:opacity-70"
          >
            <span>Scope a project</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </a>
        </div>
      </div>
    </section>
  );
}
