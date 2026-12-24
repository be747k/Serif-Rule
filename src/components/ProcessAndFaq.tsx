"use client";

import { motion } from "motion/react";
import { FAQ_ITEMS, PROCESS_STEPS } from "@/data/site";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function ProcessAndFaq() {
  return (
    <div className="w-full bg-[#F7F5F0]">
      {/* Process Strip */}
      <section
        id="process"
        className="w-full scroll-mt-[68px] border-t border-[#D8D4CC] py-20 sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <motion.div
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="mb-12 sm:mb-14"
          >
            <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
              HOW YOU START
            </span>
            <h2 className="font-serif text-[clamp(2.4rem,4.6vw,4rem)] font-normal leading-[1.05] tracking-[-0.02em] text-[#111111]">
              Three stages, clear milestones.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 divide-y divide-[#D8D4CC] border-y border-[#D8D4CC] md:grid-cols-3 md:divide-x md:divide-y-0">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.index}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: EDITORIAL_EASE,
                }}
                className="flex flex-col justify-between py-8 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0 lg:px-10"
              >
                <span className="font-mono text-[clamp(2.5rem,4vw,3.5rem)] font-normal leading-none tracking-[-0.04em] text-[#111111]">
                  {step.index}
                </span>

                <div className="mt-10 md:mt-16">
                  <h3 className="font-sans text-[18px] font-medium tracking-[-0.015em] text-[#111111]">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-[36ch] font-sans text-[14.5px] leading-[1.6] text-[#5C5A55]">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Note */}
      <section
        id="about"
        className="w-full scroll-mt-[68px] border-y border-[#D8D4CC] bg-[#F7F5F0]"
      >
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <motion.div
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
                THE PRACTICE
              </span>
            </div>

            <div className="lg:col-span-8">
              <p className="font-serif text-[clamp(1.75rem,3vw,2.6rem)] font-normal leading-[1.18] tracking-[-0.015em] text-[#111111]">
                SERIF &amp; RULE is an independent design and engineering
                practice based in Mumbai, pairing editorial taste with
                production web architecture.
              </p>
              <p className="mt-5 max-w-[62ch] font-sans text-[15px] leading-[1.65] text-[#5C5A55] sm:text-[15.5px]">
                We work directly with founders, independent artists, and
                technical teams across D2C storefronts, fine art galleries, and
                B2B platforms. Every project is handled hands-on from visual
                direction through code, with no account-manager layers or
                recycled templates.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Straight Answers FAQ */}
      <section className="w-full py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <motion.div
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="mb-12 sm:mb-14"
          >
            <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A55]">
              STRAIGHT ANSWERS
            </span>
            <h2 className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#111111]">
              Common questions, answered plainly.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-px border border-[#D8D4CC] bg-[#D8D4CC] sm:grid-cols-2 lg:grid-cols-4">
            {FAQ_ITEMS.map((item, idx) => (
              <motion.article
                key={item.question}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.05,
                  ease: EDITORIAL_EASE,
                }}
                className="flex min-h-[250px] flex-col justify-between rounded-none bg-[#F7F5F0] p-6 transition-colors duration-200 hover:bg-[#EFECE6] sm:p-7 lg:p-8"
              >
                <p className="font-sans text-[13px] leading-[1.45] text-[#5C5A55]">
                  {item.question}
                </p>

                <div className="mt-10">
                  <h3 className="font-serif text-[32px] font-normal leading-[1.02] tracking-[-0.02em] text-[#111111] sm:text-[38px] lg:text-[40px]">
                    {item.headline}
                  </h3>
                  <p className="mt-3.5 font-sans text-[13.5px] leading-[1.58] text-[#5C5A55]">
                    {item.answer}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
