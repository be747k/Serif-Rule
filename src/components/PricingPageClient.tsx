"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/PageTransition";
import Navbar, { type NavSection } from "@/components/Navbar";
import Footer from "@/components/Footer";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";
import SectionReveal from "@/components/SectionReveal";
import {
  MILESTONE_LEDGER,
  ONE_TIME_SCOPES,
  PLATFORM_FEE_NOTE,
  RETAINER_TIERS,
  SPRINT_SCOPE,
  type EngagementTab,
  type PricingCurrency,
} from "@/data/pricing";

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;

function PricingPageContent() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [activeTab, setActiveTab] = useState<EngagementTab>("one-time");
  const [currency, setCurrency] = useState<PricingCurrency>("INR");
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (inquiryOpen) {
      stop();
    } else {
      start();
    }
    return () => {
      start();
    };
  }, [inquiryOpen, stop, start]);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      if (section === "top") {
        scrollTo(0);
        return;
      }
      if (section === "contact") {
        scrollTo("#contact", 0);
      }
    },
    [scrollTo]
  );

  return (
    <div id="top" className="min-h-screen w-full bg-[#FFFFFF] text-[#1D1D1F]">
      <Navbar
        onNavigate={handleNavigate}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      <main>
        {/* 1. Left-Aligned Editorial Header & Full-Width Hairline Control Bar */}
        <section className="mx-auto max-w-[1280px] px-6 pt-[124px] max-md:pt-[100px] sm:px-10 lg:px-14">
          <SectionReveal>
            <div className="grid grid-cols-1 items-end gap-6 pb-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h1 className="font-sans text-[clamp(2.5rem,5.4vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#1D1D1F]">
                  Clear scopes,
                  <br />
                  <span className="font-serif font-normal italic">
                    fixed numbers.
                  </span>
                </h1>
              </div>

              <div className="lg:col-span-5">
                <p className="max-w-[44ch] text-[15.5px] leading-[1.6] text-[#6E6E73] lg:ml-auto">
                  Every engagement is scoped upfront around what you actually
                  need to ship. Start with a fixed build or keep studio support
                  on retainer.
                </p>
              </div>
            </div>

            {/* Full-Width Hairline Mode Bar */}
            <div className="flex flex-col items-start border-y border-[#D2D2D7] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div
                role="tablist"
                aria-label="Engagement model"
                className="flex w-full items-center gap-6 border-b border-[#E5E5EA] sm:w-auto sm:gap-7 sm:border-b-0"
              >
                <button
                  id="pricing-tab-one-time"
                  type="button"
                  role="tab"
                  data-cursor="link"
                  aria-selected={activeTab === "one-time"}
                  aria-controls="pricing-panel-one-time"
                  onClick={() => setActiveTab("one-time")}
                  className={`cursor-pointer whitespace-nowrap border-b-2 py-3.5 font-sans text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071E3] sm:py-4 ${
                    activeTab === "one-time"
                      ? "border-[#1D1D1F] text-[#1D1D1F]"
                      : "border-transparent text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  One-time builds
                </button>
                <button
                  id="pricing-tab-retainer"
                  type="button"
                  role="tab"
                  data-cursor="link"
                  aria-selected={activeTab === "retainer"}
                  aria-controls="pricing-panel-retainer"
                  onClick={() => setActiveTab("retainer")}
                  className={`cursor-pointer whitespace-nowrap border-b-2 py-3.5 font-sans text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071E3] sm:py-4 ${
                    activeTab === "retainer"
                      ? "border-[#1D1D1F] text-[#1D1D1F]"
                      : "border-transparent text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  Ongoing partnership
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-3 py-3 font-sans text-[13px] sm:py-4">
                <button
                  type="button"
                  data-cursor="link"
                  aria-pressed={currency === "INR"}
                  onClick={() => setCurrency("INR")}
                  className={`cursor-pointer whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    currency === "INR"
                      ? "font-medium text-[#0071E3]"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  INR (&#8377;)
                </button>
                <span aria-hidden="true" className="text-[#D2D2D7]">
                  /
                </span>
                <button
                  type="button"
                  data-cursor="link"
                  aria-pressed={currency === "USD"}
                  onClick={() => setCurrency("USD")}
                  className={`cursor-pointer whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    currency === "USD"
                      ? "font-medium text-[#0071E3]"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  USD ($)
                </button>
              </div>
            </div>
          </SectionReveal>
        </section>

        {/* 2. Engagement Matrix */}
        <section className="mx-auto max-w-[1280px] px-6 py-14 max-md:py-10 sm:px-10 lg:px-14">
          <AnimatePresence mode="wait">
            {activeTab === "one-time" ? (
              <motion.div
                key="one-time"
                id="pricing-panel-one-time"
                role="tabpanel"
                aria-labelledby="pricing-tab-one-time"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.25,
                  ease: EASE_OUT_APPLE,
                }}
              >
                {/* 3-Column Architectural Hairline Grid */}
                <div className="grid grid-cols-1 divide-y divide-[#D2D2D7] border-t border-[#D2D2D7] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                  {ONE_TIME_SCOPES.map((scope) => (
                    <article
                      key={scope.index}
                      className="flex flex-col justify-between py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`font-mono text-[12.5px] ${
                                scope.featured
                                  ? "text-[#0071E3]"
                                  : "text-[#86868B]"
                              }`}
                            >
                              {scope.index}
                            </span>
                            {scope.featured && (
                              <span className="inline-flex items-center gap-1.5 font-sans text-[12.5px] font-medium text-[#0071E3]">
                                <span
                                  aria-hidden="true"
                                  className="h-[6px] w-[6px] rounded-full bg-[#0071E3]"
                                />
                                <span>Most common</span>
                              </span>
                            )}
                          </div>

                          <span className="font-sans text-[13px] text-[#6E6E73]">
                            {scope.timeline}
                          </span>
                        </div>

                        <h2 className="mt-5 font-sans text-[24px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#1D1D1F]">
                          {scope.title}
                        </h2>

                        <div className="mt-5 border-b border-[#E5E5EA] pb-6">
                          <span className="block font-sans text-[12.5px] text-[#86868B]">
                            Starts from
                          </span>
                          <span className="mt-1 block font-sans text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-none tracking-[-0.035em] tabular-nums text-[#1D1D1F]">
                            {scope.price[currency]}
                          </span>
                        </div>

                        <p className="mt-5 text-[14.5px] leading-[1.6] text-[#6E6E73]">
                          {scope.summary}
                        </p>

                        <ul className="mt-6 space-y-3 text-[14px] leading-[1.5] text-[#1D1D1F]">
                          {scope.includes.map((item) => (
                            <li key={item} className="flex items-start gap-3">
                              <span
                                aria-hidden="true"
                                className={`mt-[8px] h-[4px] w-[4px] shrink-0 ${
                                  scope.featured
                                    ? "bg-[#0071E3]"
                                    : "bg-[#1D1D1F]"
                                }`}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-9 pt-2">
                        <button
                          type="button"
                          data-cursor="link"
                          onClick={() => setInquiryOpen(true)}
                          className={
                            scope.featured
                              ? "inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 py-3 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 sm:w-auto"
                              : "inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D2D2D7] bg-transparent px-6 py-3 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 sm:w-auto"
                          }
                        >
                          <span>Book a call</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Single Sprint Ledger Row */}
                <div className="mt-10 flex flex-col justify-between gap-4 border-y border-[#D2D2D7] py-6 md:flex-row md:items-center">
                  <div>
                    <h3 className="font-sans text-[16px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                      {SPRINT_SCOPE.title}
                    </h3>
                    <p className="mt-1 max-w-[62ch] text-[14.5px] leading-[1.55] text-[#6E6E73]">
                      {SPRINT_SCOPE.summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-6">
                    <span className="font-sans text-[14px] font-medium tabular-nums text-[#1D1D1F]">
                      {SPRINT_SCOPE.price[currency]} &middot;{" "}
                      {SPRINT_SCOPE.timeline}
                    </span>
                    <button
                      type="button"
                      data-cursor="link"
                      onClick={() => setInquiryOpen(true)}
                      className="cursor-pointer whitespace-nowrap font-sans text-[14px] font-medium text-[#0071E3] underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                    >
                      Inquire &rarr;
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="retainer"
                id="pricing-panel-retainer"
                role="tabpanel"
                aria-labelledby="pricing-tab-retainer"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.25,
                  ease: EASE_OUT_APPLE,
                }}
              >
                {/* 2-Column Architectural Hairline Split */}
                <div className="grid grid-cols-1 divide-y divide-[#D2D2D7] border-y border-[#D2D2D7] md:grid-cols-2 md:divide-x md:divide-y-0">
                  {RETAINER_TIERS.map((tier) => (
                    <article
                      key={tier.index}
                      className="flex flex-col justify-between py-10 md:px-10 md:first:pl-0 md:last:pr-0"
                    >
                      <div>
                        <div className="flex items-center gap-2.5 text-[13px]">
                          <span
                            className={`font-mono text-[12.5px] ${
                              tier.featured
                                ? "text-[#0071E3]"
                                : "text-[#86868B]"
                            }`}
                          >
                            {tier.index}
                          </span>
                          {tier.featured && (
                            <span className="inline-flex items-center gap-1.5 font-sans text-[12.5px] font-medium text-[#0071E3]">
                              <span
                                aria-hidden="true"
                                className="h-[6px] w-[6px] rounded-full bg-[#0071E3]"
                              />
                              <span>Recommended</span>
                            </span>
                          )}
                        </div>

                        <h2 className="mt-5 font-sans text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#1D1D1F]">
                          {tier.title}
                        </h2>

                        <div className="mt-5 border-b border-[#E5E5EA] pb-6">
                          <div className="flex items-baseline gap-2">
                            <span className="font-sans text-[clamp(2.1rem,3.2vw,2.9rem)] font-semibold leading-none tracking-[-0.035em] tabular-nums text-[#1D1D1F]">
                              {tier.price[currency]}
                            </span>
                            <span className="font-sans text-[15px] font-normal text-[#6E6E73]">
                              / month
                            </span>
                          </div>
                        </div>

                        <p className="mt-5 max-w-[48ch] text-[14.5px] leading-[1.6] text-[#6E6E73]">
                          {tier.summary}
                        </p>

                        <ul className="mt-6 space-y-3 text-[14.5px] leading-[1.5] text-[#1D1D1F]">
                          {tier.includes.map((item) => (
                            <li key={item} className="flex items-start gap-3">
                              <span
                                aria-hidden="true"
                                className={`mt-[8.5px] h-[4px] w-[4px] shrink-0 ${
                                  tier.featured
                                    ? "bg-[#0071E3]"
                                    : "bg-[#1D1D1F]"
                                }`}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-9 pt-2">
                        <button
                          type="button"
                          data-cursor="link"
                          onClick={() => setInquiryOpen(true)}
                          className={
                            tier.featured
                              ? "inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 py-3 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 sm:w-auto"
                              : "inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D2D2D7] bg-transparent px-6 py-3 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 sm:w-auto"
                          }
                        >
                          <span>Book a call</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Bottom Terms Strip */}
                <div className="flex flex-col justify-between gap-3 pt-6 text-[13.5px] text-[#6E6E73] sm:flex-row sm:items-center">
                  <p>
                    Rolling 30-day cycle with no long-term lock-in. Pause or
                    wrap up with 14 days notice.
                  </p>
                  <button
                    type="button"
                    data-cursor="link"
                    onClick={() => setActiveTab("one-time")}
                    className="w-fit shrink-0 cursor-pointer whitespace-nowrap font-medium text-[#0071E3] underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                  >
                    Need a one-time build instead? &rarr;
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* 3. Full-Bleed Obsidian Milestone & Terms Band */}
        <section
          data-theme="dark"
          data-surface="dark"
          className="w-full border-b border-[#2C2C2E] bg-[#000000] py-24 text-[#FFFFFF] max-md:py-16"
        >
          <SectionReveal>
            <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-14">
              <div className="lg:col-span-5">
                <div className="font-sans text-[clamp(2.8rem,5.5vw,4.75rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#FFFFFF]">
                  50 / 30 / 20
                </div>

                <p className="mt-5 max-w-[36ch] text-[16px] leading-[1.6] text-[#A1A1A6]">
                  Every one-time build runs on three clear milestones. You pay
                  as tangible work is delivered, and you own 100% of the code
                  and assets at handover.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    data-cursor="link"
                    onClick={() => setInquiryOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FFFFFF] px-6 py-3 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2997FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#000000]"
                  >
                    <span>Book a call</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>

                  <TransitionLink
                    href="/process"
                    data-cursor="link"
                    className="whitespace-nowrap font-sans text-[14px] font-medium text-[#2997FF] underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2997FF]"
                  >
                    See our process &amp; FAQ &rarr;
                  </TransitionLink>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="divide-y divide-[#2C2C2E] border-y border-[#2C2C2E]">
                  {MILESTONE_LEDGER.map((row) => (
                    <div
                      key={row.percent}
                      className="grid grid-cols-1 items-baseline gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                    >
                      <span className="font-mono text-[14px] text-[#2997FF] sm:col-span-2">
                        {row.percent}
                      </span>
                      <span className="font-sans text-[16px] font-semibold text-[#FFFFFF] sm:col-span-4">
                        {row.stage}
                      </span>
                      <p className="font-sans text-[14.5px] leading-[1.6] text-[#A1A1A6] sm:col-span-6">
                        {row.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-5 font-sans text-[13px] leading-[1.6] text-[#86868B]">
                  {PLATFORM_FEE_NOTE}
                </p>
              </div>
            </div>
          </SectionReveal>
        </section>
      </main>

      <Footer />

      <InquiryDrawer open={inquiryOpen} onClose={() => setInquiryOpen(false)} />

      <MagneticCursor />
    </div>
  );
}

export default function PricingPageClient() {
  return (
    <SmoothScroll>
      <PricingPageContent />
    </SmoothScroll>
  );
}
