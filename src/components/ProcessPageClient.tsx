"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TransitionLink } from "@/components/PageTransition";
import {
  ArrowRight,
  Check,
  Code2,
  Compass,
  LayoutGrid,
  Plus,
  Send,
  type LucideIcon,
} from "lucide-react";
import Navbar, { type NavSection } from "@/components/Navbar";
import Footer from "@/components/Footer";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";
import SectionReveal from "@/components/SectionReveal";

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;

interface MethodStage {
  id: "audit" | "identity" | "engineering" | "launch";
  stageIndex: string;
  weekLabel: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  stickyClass: string;
}

const METHOD_STAGES: readonly MethodStage[] = [
  {
    id: "audit",
    stageIndex: "01",
    weekLabel: "Week 1",
    title: "Audit & direction",
    description:
      "We inspect your current storefront, catalog, or technical brief, isolate conversion leaks, and lock the site architecture and visual tokens before a single screen is coded.",
    Icon: Compass,
    stickyClass: "lg:sticky lg:top-[96px] lg:z-[1]",
  },
  {
    id: "identity",
    stageIndex: "02",
    weekLabel: "Weeks 1-2",
    title: "Identity & interface",
    description:
      "Typography hierarchy, layout grids, and responsive states are designed for mobile, tablet, and desktop together. Art direction and product framing are locked in the same pass.",
    Icon: LayoutGrid,
    stickyClass: "lg:sticky lg:top-[114px] lg:z-[2]",
  },
  {
    id: "engineering",
    stageIndex: "03",
    weekLabel: "Weeks 2-4",
    title: "Engineering & build",
    description:
      "We build directly in production code: custom Shopify OS 2.0 Liquid sections and metafields, or Next.js and Tailwind web applications engineered for clean motion and fast loads.",
    Icon: Code2,
    stickyClass: "lg:sticky lg:top-[132px] lg:z-[3]",
  },
  {
    id: "launch",
    stageIndex: "04",
    weekLabel: "Week 4+",
    title: "QA, launch & support",
    description:
      "Every build is tested on real phones and desktop browsers for layout stability, touch scroll, and checkout reliability. We ship to your domain, hand over clean repositories, and stay on for post-launch polish.",
    Icon: Send,
    stickyClass: "lg:sticky lg:top-[150px] lg:z-[4]",
  },
];

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "How long does a typical Shopify or Next.js build take?",
    answer:
      "Most focused storefronts and agency websites ship in 3 to 5 weeks from kickoff to production. Larger custom B2B applications or multi-collection migrations are scoped in weekly milestones so you always see progress.",
  },
  {
    question:
      "Do you work with existing Shopify themes or build from scratch?",
    answer:
      "Both. For D2C brands we often customize OS 2.0 themes like Dawn or Vessel with bespoke Liquid sections, metafield architectures, and conversion upgrades. For custom digital products or editorial sites, we build from scratch in Next.js, TypeScript, and Tailwind.",
  },
  {
    question: "What do you need from us to get started?",
    answer:
      "A short brief on what you sell, your target launch window, and any existing brand assets or product photography. If you do not have brand direction or visuals yet, we scope that directly into Stage 01 and Stage 02.",
  },
  {
    question: "Will we own the code, Shopify theme, and domain?",
    answer:
      "Yes, 100%. Every build is delivered into your own Shopify store, GitHub repository, and Vercel or domain account with clean source code and a short handover walkthrough.",
  },
  {
    question: "How is pricing structured?",
    answer:
      "Every engagement is quoted as a fixed project scope with milestone payments tied to tangible stages, rather than open-ended hourly billing. Use Book a call to share your scope and we will send a clear breakdown within 24 hours.",
  },
];

const CALENDAR_DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

const TOKEN_SWATCHES = [
  { hex: "#FFFFFF", border: true },
  { hex: "#F5F5F7", border: true },
  { hex: "#1D1D1F", border: false },
  { hex: "#0071E3", border: false },
] as const;

const MODULE_ROWS = [
  { label: "Custom Sections", state: "READY" },
  { label: "Metafield Schema", state: "SYNCED" },
  { label: "Responsive Media", state: "VERIFIED" },
  { label: "Core Web Vitals", state: "PASS" },
] as const;

function MethodSchematic({ id }: { id: MethodStage["id"] }) {
  if (id === "audit") {
    const dates = [
      { d: "01", active: false, outline: false },
      { d: "02", active: false, outline: false },
      { d: "03", active: false, outline: false },
      { d: "04", active: true, outline: false },
      { d: "05", active: false, outline: false },
      { d: "06", active: false, outline: false },
      { d: "07", active: false, outline: true },
    ];
    return (
      <div className="flex h-full flex-col justify-between gap-5">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 font-sans text-[12px]">
          <span className="font-medium text-[#1D1D1F]">Sprint 01</span>
          <span className="inline-flex items-center gap-1.5 text-[#6E6E73]">
            <span
              aria-hidden="true"
              className="inline-block h-[6px] w-[6px] rounded-full bg-[#0071E3]"
            />
            Kickoff locked
          </span>
        </div>

        <div>
          <div className="grid grid-cols-7 gap-1.5 text-center font-sans text-[12px] text-[#86868B]">
            {CALENDAR_DAYS.map((day, i) => (
              <span key={`${day}-${i}`} className="py-1">
                {day}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {dates.map((cell) => (
              <div
                key={cell.d}
                className={`flex min-h-[72px] flex-col justify-between rounded-[6px] border p-2 font-mono text-[12px] max-sm:min-h-[58px] max-sm:p-1.5 ${
                  cell.active
                    ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                    : cell.outline
                      ? "border-[#0071E3] bg-[#FFFFFF] text-[#1D1D1F]"
                      : "border-[#E5E5EA] bg-[#FFFFFF] text-[#6E6E73]"
                }`}
              >
                <span className="font-medium">{cell.d}</span>
                {(cell.active || cell.outline) && (
                  <span
                    aria-hidden="true"
                    className={`block h-[4px] w-full rounded-full ${
                      cell.active ? "bg-[#FFFFFF]/60" : "bg-[#0071E3]"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5EA] pt-3">
          <div className="flex flex-wrap items-center gap-3">
            {TOKEN_SWATCHES.map((swatch) => (
              <span
                key={swatch.hex}
                className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#6E6E73]"
              >
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] ${
                    swatch.border ? "border border-[#D2D2D7]" : ""
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  <Check
                    className={`h-2.5 w-2.5 ${
                      swatch.hex === "#1D1D1F" || swatch.hex === "#0071E3"
                        ? "text-[#FFFFFF]"
                        : "text-[#1D1D1F]"
                    }`}
                    strokeWidth={2.5}
                  />
                </span>
                <span className="hidden sm:inline">{swatch.hex}</span>
              </span>
            ))}
          </div>
          <span className="font-sans text-[12px] text-[#6E6E73]">
            Tokens locked
          </span>
        </div>
      </div>
    );
  }

  if (id === "identity") {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 font-sans text-[12px]">
          <span className="font-medium text-[#1D1D1F]">Design system</span>
          <span className="font-mono text-[#6E6E73]">1440 / 390</span>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3">
          <div className="flex flex-col justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <span className="font-sans text-[12px] text-[#86868B]">
              Type specimen
            </span>
            <span className="font-serif text-[44px] leading-none tracking-[-0.03em] text-[#1D1D1F] max-sm:text-[36px]">
              Aa
            </span>
            <span className="font-sans text-[12px] text-[#6E6E73]">
              Instrument Serif
            </span>
          </div>

          <div className="flex flex-col justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <span className="font-sans text-[12px] text-[#86868B]">
              Desktop grid
            </span>
            <div className="space-y-1.5">
              <div className="h-2 w-1/3 bg-[#1D1D1F]" />
              <div className="h-1.5 w-full bg-[#E5E5EA]" />
              <div className="h-1.5 w-4/5 bg-[#E5E5EA]" />
              <div className="mt-2 grid grid-cols-3 gap-1.5 pt-1">
                <div className="h-8 rounded-[2px] border border-[#D2D2D7] bg-[#F5F5F7]" />
                <div className="h-8 rounded-[2px] border border-[#D2D2D7] bg-[#1D1D1F]" />
                <div className="h-8 rounded-[2px] border border-[#D2D2D7] bg-[#F5F5F7]" />
              </div>
            </div>
            <span className="font-sans text-[12px] text-[#6E6E73]">
              12 columns
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <div className="flex h-full flex-col justify-between">
              <span className="font-sans text-[12px] text-[#86868B]">
                Mobile
              </span>
              <span className="font-mono text-[12px] text-[#6E6E73]">
                390px
              </span>
            </div>
            <div className="flex h-[78px] w-[42px] shrink-0 flex-col justify-between rounded-[6px] border border-[#1D1D1F] bg-[#F5F5F7] p-1.5">
              <div className="mx-auto h-0.5 w-4 bg-[#1D1D1F]" />
              <div className="space-y-1">
                <div className="h-1 w-full bg-[#1D1D1F]" />
                <div className="h-1 w-2/3 bg-[#86868B]" />
                <div className="h-6 w-full rounded-[2px] border border-[#D2D2D7] bg-[#FFFFFF]" />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <span className="font-sans text-[12px] text-[#86868B]">
              Spacing
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-sans text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#1D1D1F] max-sm:text-[22px]">
                8pt
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-2 bg-[#1D1D1F]" />
              <span className="h-1.5 w-4 bg-[#1D1D1F]" />
              <span className="h-1.5 w-6 bg-[#0071E3]" />
              <span className="h-1.5 flex-1 bg-[#E5E5EA]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === "engineering") {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E5EA] pb-3">
          <div className="flex items-center gap-4 font-sans text-[12px]">
            <span className="-mb-[13px] border-b-2 border-[#1D1D1F] pb-3 font-medium text-[#1D1D1F]">
              EditorialStage.tsx
            </span>
            <span className="text-[#86868B]">theme.liquid</span>
          </div>
          <span className="font-sans text-[12px] text-[#6E6E73]">
            Build
          </span>
        </div>

        <div className="divide-y divide-[#E5E5EA] rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF]">
          {MODULE_ROWS.map((row, idx) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] text-[#86868B]">
                  0{idx + 1}
                </span>
                <span className="font-sans text-[13.5px] font-medium text-[#1D1D1F]">
                  {row.label}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-sans text-[12px] text-[#6E6E73]">
                <span
                  aria-hidden="true"
                  className="inline-block h-[6px] w-[6px] rounded-full bg-[#34C759]"
                />
                {row.state.charAt(0) + row.state.slice(1).toLowerCase()}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5EA] pt-3 font-sans text-[12px]">
          <span className="font-medium text-[#1D1D1F]">
            Performance 99 &middot; Checks passing
          </span>
          <span className="text-[#0071E3]">Next.js / OS 2.0</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 font-sans text-[12px]">
        <span className="font-medium text-[#1D1D1F]">Release thread</span>
        <span className="text-[#6E6E73]">Week 4+</span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3">
        <div className="ml-auto max-w-[85%] rounded-[10px] rounded-br-[2px] bg-[#000000] px-4 py-3 text-[13.5px] leading-[1.5] text-[#FFFFFF]">
          Staging approved. Ready to push live?
        </div>

        <div className="mr-auto max-w-[88%] rounded-[10px] rounded-bl-[2px] border border-[#D2D2D7] bg-[#FFFFFF] px-4 py-3 text-[13.5px] leading-[1.5] text-[#1D1D1F]">
          Deployed to production. Domain &amp; SSL verified.
        </div>

        <div className="mt-1 flex items-center justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] px-3.5 py-2.5 font-sans text-[12px] text-[#6E6E73]">
          <span>Repository handover</span>
          <span className="font-medium text-[#1D1D1F]">Shared</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#E5E5EA] pt-3 font-sans text-[12px]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F]">
          <span
            aria-hidden="true"
            className="inline-block h-[6px] w-[6px] rounded-full bg-[#34C759]"
          />
          Production active
        </span>
        <span className="font-mono text-[#6E6E73]">200 OK</span>
      </div>
    </div>
  );
}

function ProcessPageContent() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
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
        {/* Unified Monumental Header + Jump Bar + Merged Thesis (#FFFFFF) */}
        <section className="mx-auto max-w-[1440px] px-6 pb-16 pt-[124px] max-md:pb-12 max-md:pt-[96px] sm:px-10 lg:px-14">
          <SectionReveal>
          {/* Row 1: Monumental Process Display Header + Dual CTAs */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-sans text-[clamp(3.6rem,10.5vw,9.2rem)] font-semibold leading-[0.88] tracking-[-0.055em] text-[#1D1D1F]">
                Process
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 pb-1 sm:pb-2">
              <button
                type="button"
                data-cursor="link"
                onClick={() => setInquiryOpen(true)}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2"
              >
                <span>Book a call</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() => scrollTo("#method", 0)}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2"
              >
                Jump to method &darr;
              </button>
            </div>
          </div>

          {/* Row 2: Slim 1px Hairline Jump Sub-Bar */}
          <nav
            aria-label="Process page sections"
            className="mt-8 flex items-center justify-between gap-4 overflow-x-auto border-t border-[#D2D2D7] pt-3"
          >
            <div className="flex items-center gap-6">
              <button
                type="button"
                data-cursor="link"
                onClick={() => scrollTo("#method", 0)}
                className="inline-flex cursor-pointer items-baseline whitespace-nowrap border-b-2 border-[#1D1D1F] pb-2 text-[13.5px] font-medium text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <span>Method</span>
                <span className="ml-1.5 font-mono text-[12px] text-[#86868B]">
                  {String(METHOD_STAGES.length).padStart(2, "0")}
                </span>
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() => scrollTo("#philosophy", 0)}
                className="inline-flex cursor-pointer items-baseline whitespace-nowrap border-b-2 border-transparent pb-2 text-[13.5px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <span>Philosophy</span>
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() => scrollTo("#faq", 0)}
                className="inline-flex cursor-pointer items-baseline whitespace-nowrap border-b-2 border-transparent pb-2 text-[13.5px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <span>FAQ</span>
                <span className="ml-1.5 font-mono text-[12px] text-[#86868B]">
                  {String(FAQ_ITEMS.length).padStart(2, "0")}
                </span>
              </button>
              <button
                type="button"
                data-cursor="link"
                onClick={() => scrollTo("#timeline", 0)}
                className="inline-flex cursor-pointer items-baseline whitespace-nowrap border-b-2 border-transparent pb-2 text-[13.5px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <span>Timeline</span>
              </button>
            </div>

            <TransitionLink
              href="/work"
              data-cursor="link"
              className="hidden shrink-0 whitespace-nowrap pb-2 font-sans text-[13px] font-medium text-[#6E6E73] transition-colors duration-200 hover:text-[#0071E3] sm:inline-flex"
            >
              View selected work &rarr;
            </TransitionLink>
          </nav>
          </SectionReveal>

          {/* Row 3: Merged 2-Column Thesis Block */}
          <SectionReveal delay={60}>
          <div className="mt-10 grid grid-cols-1 gap-10 border-t border-[#D2D2D7] pt-10 lg:mt-12 lg:grid-cols-12 lg:gap-0 lg:pt-12">
            <div className="lg:col-span-6 lg:pr-12">
              <h2 className="font-sans text-[clamp(1.95rem,3.6vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#1D1D1F]">
                Built to ship,
                <br />
                <span className="font-serif font-normal italic">
                  not stall in decks.
                </span>
              </h2>
              <p className="mt-4 max-w-[48ch] text-[15px] leading-[1.65] text-[#6E6E73]">
                Most digital projects stall between strategy slides, slow
                handoffs, and fragile templates that break on real phones. By
                the time a site goes live, momentum is gone.
              </p>
            </div>

            <div className="border-t border-[#D2D2D7] pt-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              <h2 className="font-sans text-[clamp(1.85rem,3.1vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#1D1D1F]">
                The gap between
                <br />
                <span className="text-[#86868B] line-through decoration-[#86868B] decoration-2">
                  &ldquo;we should&rdquo;
                </span>{" "}
                and{" "}
                <span className="inline-block bg-[#1D1D1F] px-2.5 py-0.5 font-serif font-normal italic text-[#FFFFFF]">
                  &ldquo;it is live.&rdquo;
                </span>
              </h2>
              <p className="mt-4 max-w-[48ch] text-[15px] leading-[1.65] text-[#1D1D1F]">
                SERIF &amp; RULE works as a senior design and engineering
                partner. We audit fast, lock visual tokens early, build directly
                in production code, and ship in clear weekly checkpoints.
              </p>
            </div>
          </div>
          </SectionReveal>
        </section>

        {/* Band 3: The Method (#method, #000000 Obsidian Full-Bleed) */}
        <section
          id="method"
          data-theme="dark"
          className="w-full bg-[#000000] py-24 text-[#FFFFFF] max-md:py-16"
        >
          <SectionReveal>
          <div className="mx-auto mb-14 max-w-[1160px] px-6 max-md:mb-10 sm:px-10">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="font-sans text-[clamp(2.2rem,4.6vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-[#FFFFFF]">
                The craft is in
                <br />
                <span className="font-serif font-normal italic text-[#F5F5F7]">
                  the method.
                </span>
              </h2>
              <p className="max-w-[38ch] text-[15px] leading-[1.6] text-[#A1A1A6]">
                Four clear stages from kickoff to live production. Every phase
                ends with tangible deliverables you can inspect and approve.
              </p>
            </div>
          </div>
          </SectionReveal>

          <div className="mx-auto max-w-[1160px] space-y-6 px-6 sm:px-10">
            {METHOD_STAGES.map((stage) => {
              const Icon = stage.Icon;
              return (
                <article
                  key={stage.id}
                  className={`${stage.stickyClass} grid grid-cols-1 items-stretch gap-8 rounded-[12px] border border-[#2C2C2E] bg-[#FFFFFF] p-7 text-[#1D1D1F] shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-9 lg:grid-cols-12 lg:p-10`}
                >
                  <SectionReveal className="flex flex-col justify-center gap-6 lg:col-span-5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[6px] border border-[#D2D2D7] text-[#1D1D1F]"
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                      </span>
                      <span className="font-sans text-[12px] font-medium text-[#6E6E73]">
                        Stage{" "}
                        <span className="font-mono text-[#0071E3]">
                          {stage.stageIndex}
                        </span>{" "}
                        &middot; {stage.weekLabel}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[clamp(1.6rem,2.4vw,2.15rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1D1D1F]">
                        {stage.title}
                      </h3>
                      <p className="mt-3 text-[15px] leading-[1.6] text-[#6E6E73]">
                        {stage.description}
                      </p>
                    </div>
                  </SectionReveal>

                  <div className="flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[8px] border border-[#E5E5EA] bg-[#F5F5F7] p-5 sm:min-h-[280px] sm:p-6 lg:col-span-7">
                    <SectionReveal
                      delay={80}
                      className="flex h-full flex-1 flex-col justify-between"
                    >
                      <MethodSchematic id={stage.id} />
                    </SectionReveal>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Band 4: Studio Philosophy Pull-Quote (#F5F5F7) */}
        <section id="philosophy" className="w-full border-b border-[#D2D2D7] bg-[#F5F5F7]">
          <SectionReveal>
          <div className="mx-auto max-w-[1000px] px-6 py-24 max-md:py-16 sm:px-10">
            <blockquote className="font-serif text-[clamp(1.75rem,3.6vw,3rem)] font-normal leading-[1.2] tracking-[-0.02em]">
              <span className="text-[#86868B]">
                &ldquo;Most brands do not need another bloated agency retainer
                or a 60-slide deck.{" "}
              </span>
              <span className="text-[#1D1D1F]">
                They need senior design and engineering working directly in
                production until the build ships cleanly{" "}
              </span>
              <span className="italic text-[#86868B]">
                and performs on every screen.&rdquo;
              </span>
            </blockquote>
          </div>
          </SectionReveal>
        </section>

        {/* Band 5: Common Questions (#faq, #FFFFFF) */}
        <section id="faq" className="w-full bg-[#FFFFFF]">
          <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-10 px-6 py-24 max-md:py-16 sm:px-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:sticky lg:top-[112px] lg:col-span-4">
              <SectionReveal>
              <h2 className="font-sans text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#1D1D1F]">
                You were
                <br />
                <span className="font-serif font-normal italic">
                  going to ask.
                </span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-[1.6] text-[#6E6E73]">
                Direct answers on timelines, tech stack, and how we work
                together.
              </p>
              <TransitionLink
                href="/work"
                data-cursor="link"
                className="mt-6 inline-flex items-center gap-2 font-sans text-[13.5px] font-medium text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3]"
              >
                <span>Browse selected work &rarr;</span>
              </TransitionLink>
              </SectionReveal>
            </div>

            <SectionReveal
              delay={60}
              className="divide-y divide-[#D2D2D7] border-y border-[#D2D2D7] lg:col-span-8"
            >
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      data-cursor="link"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${idx}`}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
                    >
                      <span className="text-[17px] font-medium leading-[1.35] tracking-[-0.015em] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3] max-sm:text-[15.5px]">
                        {item.question}
                      </span>
                      <Plus
                        className={`h-[18px] w-[18px] shrink-0 text-[#6E6E73] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? "rotate-45 text-[#1D1D1F]" : "rotate-0"
                        }`}
                        strokeWidth={1.6}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${idx}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: prefersReduced ? 0 : 0.35,
                            ease: EASE_OUT_APPLE,
                          }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-[64ch] pb-6 pr-8 text-[15px] leading-[1.65] text-[#6E6E73]">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </SectionReveal>
          </div>
        </section>

        {/* Band 6: Engagement Model Closing Band (#000000 Obsidian) */}
        <section
          id="timeline"
          data-theme="dark"
          className="w-full border-t border-[#2C2C2E] bg-[#000000] text-[#FFFFFF]"
        >
          <SectionReveal>
          <div className="mx-auto max-w-[1160px] px-6 py-24 max-md:py-16 sm:px-10">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div>
                <div className="font-sans text-[clamp(3.2rem,9.5vw,8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[#FFFFFF]">
                  3-5 Weeks
                </div>
                <p className="mt-3 font-sans text-[15px] text-[#A1A1A6]">
                  typical timeline from kickoff to live launch
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pb-1">
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => setInquiryOpen(true)}
                  className="inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF]"
                >
                  <span>Book a call</span>
                  <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
                </button>
                <TransitionLink
                  href="/work"
                  data-cursor="link"
                  className="inline-flex h-[46px] items-center justify-center whitespace-nowrap rounded-full border border-[#2C2C2E] bg-transparent px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF]"
                >
                  View work
                </TransitionLink>
              </div>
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

export default function ProcessPageClient() {
  return (
    <SmoothScroll>
      <ProcessPageContent />
    </SmoothScroll>
  );
}
