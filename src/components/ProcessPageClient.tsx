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

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;

interface MethodStage {
  id: "audit" | "identity" | "engineering" | "launch";
  stageTag: string;
  title: string;
  description: string;
  outputs: string;
  Icon: LucideIcon;
  stickyClass: string;
}

const METHOD_STAGES: readonly MethodStage[] = [
  {
    id: "audit",
    stageTag: "STAGE 01  ·  WEEK 01",
    title: "Audit & direction",
    description:
      "We inspect your current storefront, catalog, or technical brief, isolate conversion leaks, and lock the site architecture and visual tokens before a single screen is coded.",
    outputs: "SCOPE BRIEF  /  SITEMAP  /  DESIGN TOKENS",
    Icon: Compass,
    stickyClass: "lg:sticky lg:top-[96px] lg:z-[1]",
  },
  {
    id: "identity",
    stageTag: "STAGE 02  ·  WEEKS 01-02",
    title: "Identity & interface",
    description:
      "Typography hierarchy, layout grids, and responsive states are designed for mobile, tablet, and desktop together. Art direction and product framing are locked in the same pass.",
    outputs: "RESPONSIVE UI  /  TYPE SCALE  /  ART DIRECTION",
    Icon: LayoutGrid,
    stickyClass: "lg:sticky lg:top-[114px] lg:z-[2]",
  },
  {
    id: "engineering",
    stageTag: "STAGE 03  ·  WEEKS 02-04",
    title: "Engineering & build",
    description:
      "We build directly in production code: custom Shopify OS 2.0 Liquid sections and metafields, or Next.js and Tailwind web applications engineered for clean motion and fast loads.",
    outputs: "SHOPIFY LIQUID OR NEXT.JS  /  METAFIELDS  /  MOTION",
    Icon: Code2,
    stickyClass: "lg:sticky lg:top-[132px] lg:z-[3]",
  },
  {
    id: "launch",
    stageTag: "STAGE 04  ·  WEEK 04+",
    title: "QA, launch & support",
    description:
      "Every build is tested on real phones and desktop browsers for layout stability, touch scroll, and checkout reliability. We ship to your domain, hand over clean repositories, and stay on for post-launch polish.",
    outputs: "REAL-DEVICE QA  /  VERCEL / SHOPIFY LAUNCH  /  HANDOVER",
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
      { d: "01", note: "" },
      { d: "02", note: "" },
      { d: "03", note: "" },
      { d: "04", note: "AUDIT", active: true },
      { d: "05", note: "" },
      { d: "06", note: "" },
      { d: "07", note: "LOCK", outline: true },
    ];
    return (
      <div className="flex h-full flex-col justify-between gap-5">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 font-mono text-[10px] uppercase tracking-[0.12em]">
          <span className="font-medium text-[#1D1D1F]">SPRINT 01</span>
          <span className="inline-flex items-center gap-1.5 text-[#6E6E73]">
            <span
              aria-hidden="true"
              className="inline-block h-[5px] w-[5px] rounded-full bg-[#0071E3]"
            />
            KICKOFF LOCKED
          </span>
        </div>

        <div>
          <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[9px] uppercase tracking-[0.1em] text-[#86868B]">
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
                className={`flex min-h-[72px] flex-col justify-between rounded-[6px] border p-2 font-mono text-[10px] max-sm:min-h-[58px] max-sm:p-1.5 ${
                  cell.active
                    ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                    : cell.outline
                      ? "border-[#0071E3] bg-[#FFFFFF] text-[#1D1D1F]"
                      : "border-[#E5E5EA] bg-[#FFFFFF] text-[#6E6E73]"
                }`}
              >
                <span className="font-medium">{cell.d}</span>
                {cell.note && (
                  <span
                    className={`truncate text-[8px] tracking-[0.08em] ${
                      cell.active ? "text-[#FFFFFF]" : "text-[#0071E3]"
                    }`}
                  >
                    {cell.note}
                  </span>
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
                className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#6E6E73]"
              >
                <span
                  className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] ${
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
                <span>{swatch.hex}</span>
              </span>
            ))}
          </div>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#86868B]">
            TOKENS
          </span>
        </div>
      </div>
    );
  }

  if (id === "identity") {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 font-mono text-[10px] uppercase tracking-[0.12em]">
          <span className="font-medium text-[#1D1D1F]">FIGMA / FRAME 02</span>
          <span className="text-[#86868B]">1440px &middot; 390px</span>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3">
          <div className="flex flex-col justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#86868B]">
              TYPE SPECIMEN
            </span>
            <span className="font-serif text-[44px] leading-none tracking-[-0.03em] text-[#1D1D1F] max-sm:text-[36px]">
              Aa
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#6E6E73]">
              INSTRUMENT SERIF
            </span>
          </div>

          <div className="flex flex-col justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#86868B]">
              DESKTOP HERO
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
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#6E6E73]">
              12-COL GRID
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] p-4">
            <div className="flex h-full flex-col justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#86868B]">
                MOBILE
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#6E6E73]">
                390 &times; 844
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
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#86868B]">
              SPACING RULE
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-sans text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#1D1D1F] max-sm:text-[22px]">
                1px / 8pt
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
          <div className="flex items-center gap-4 font-mono text-[10px] tracking-[0.06em]">
            <span className="-mb-[13px] border-b-2 border-[#1D1D1F] pb-3 font-medium text-[#1D1D1F]">
              EditorialStage.tsx
            </span>
            <span className="text-[#86868B]">theme.liquid</span>
          </div>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#86868B]">
            BUILD
          </span>
        </div>

        <div className="divide-y divide-[#E5E5EA] rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF]">
          {MODULE_ROWS.map((row, idx) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-4 py-3 font-mono text-[10.5px]"
            >
              <div className="flex items-center gap-3">
                <span className="text-[#86868B]">0{idx + 1}</span>
                <span className="font-sans text-[13.5px] font-medium text-[#1D1D1F]">
                  {row.label}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.1em] text-[#6E6E73]">
                <span
                  aria-hidden="true"
                  className="inline-block h-[5px] w-[5px] rounded-full bg-[#34C759]"
                />
                {row.state}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5EA] pt-3 font-mono text-[10px] uppercase tracking-[0.1em]">
          <span className="font-medium text-[#1D1D1F]">
            PERFORMANCE 99 &middot; TYPECHECK PASS
          </span>
          <span className="text-[#0071E3]">NEXT.JS / OS 2.0</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 font-mono text-[10px] uppercase tracking-[0.12em]">
        <span className="font-medium text-[#1D1D1F]">RELEASE THREAD</span>
        <span className="text-[#86868B]">WEEK 04+</span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3">
        <div className="ml-auto max-w-[85%] rounded-[10px] rounded-br-[2px] bg-[#000000] px-4 py-3 text-[13.5px] leading-[1.5] text-[#FFFFFF]">
          Staging approved. Ready to push live?
        </div>

        <div className="mr-auto max-w-[88%] rounded-[10px] rounded-bl-[2px] border border-[#D2D2D7] bg-[#FFFFFF] px-4 py-3 text-[13.5px] leading-[1.5] text-[#1D1D1F]">
          Deployed to production. Domain &amp; SSL verified.
        </div>

        <div className="mt-1 flex items-center justify-between rounded-[6px] border border-[#E5E5EA] bg-[#FFFFFF] px-3.5 py-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#6E6E73]">
          <span>REPO HANDOVER</span>
          <span className="text-[#1D1D1F]">SHARED</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#E5E5EA] pt-3 font-mono text-[10px] uppercase tracking-[0.1em]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F]">
          <span
            aria-hidden="true"
            className="inline-block h-[5px] w-[5px] rounded-full bg-[#34C759]"
          />
          PRODUCTION &middot; HTTPS ACTIVE
        </span>
        <span className="text-[#86868B]">200 OK</span>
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
        {/* Band 1: Editorial Hero (#FFFFFF) */}
        <section className="mx-auto max-w-[1200px] px-6 pb-16 pt-[132px] max-md:pb-12 max-md:pt-[104px] sm:px-10">
          <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
            SERIF &amp; RULE&nbsp;&nbsp;/&nbsp;&nbsp;PROCESS &amp; METHOD
          </span>

          <div className="mt-5 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-sans text-[clamp(2.6rem,5.8vw,5rem)] font-semibold leading-[1.01] tracking-[-0.04em] text-[#1D1D1F]">
                Built to ship,
                <br />
                <span className="font-serif font-normal italic">
                  not stall in decks.
                </span>
              </h1>
            </div>

            <div className="lg:col-span-5">
              <p className="text-[15.5px] leading-[1.6] text-[#6E6E73]">
                A structured four-stage studio method for Shopify storefronts,
                B2B web apps, and brand systems. Direct collaboration from first
                audit to live domain.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => setInquiryOpen(true)}
                  className="inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
                >
                  <span>Book a call</span>
                  <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => scrollTo("#method", 0)}
                  className="inline-flex h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F]"
                >
                  Jump to method &darr;
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: "The Gap" Statement (#F5F5F7) */}
        <section className="w-full border-y border-[#D2D2D7] bg-[#F5F5F7]">
          <div className="mx-auto max-w-[1200px] px-6 py-24 max-md:py-16 sm:px-10">
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
              01&nbsp;&nbsp;/&nbsp;&nbsp;THE PROBLEM
            </span>

            <h2 className="mt-5 font-sans text-[clamp(2.1rem,5vw,4.3rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-[#1D1D1F]">
              The gap between
              <br />
              <span className="text-[#86868B] line-through decoration-[#86868B] decoration-2">
                &ldquo;we should&rdquo;
              </span>{" "}
              and{" "}
              <span className="inline-block bg-[#1D1D1F] px-3 py-0.5 font-serif font-normal italic text-[#FFFFFF]">
                &ldquo;it is live.&rdquo;
              </span>
            </h2>

            <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#D2D2D7] pt-8 text-[15px] leading-[1.65] md:grid-cols-2">
              <p className="text-[#6E6E73]">
                Most digital projects stall between strategy slides, slow
                handoffs, and fragile templates that break on real phones. By
                the time a site goes live, momentum is gone.
              </p>
              <p className="text-[#1D1D1F]">
                SERIF &amp; RULE works as a senior design and engineering
                partner. We audit fast, lock visual tokens early, build directly
                in production code, and ship in clear weekly checkpoints.
              </p>
            </div>
          </div>
        </section>

        {/* Band 3: The Method (#method, #000000 Obsidian Full-Bleed) */}
        <section
          id="method"
          data-theme="dark"
          className="w-full bg-[#000000] py-24 text-[#FFFFFF] max-md:py-16"
        >
          <div className="mx-auto mb-14 max-w-[1160px] px-6 max-md:mb-10 sm:px-10">
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
              02&nbsp;&nbsp;/&nbsp;&nbsp;THE METHOD
            </span>

            <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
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

          <div className="mx-auto max-w-[1160px] space-y-6 px-6 sm:px-10">
            {METHOD_STAGES.map((stage) => {
              const Icon = stage.Icon;
              return (
                <article
                  key={stage.id}
                  className={`${stage.stickyClass} grid grid-cols-1 items-stretch gap-8 rounded-[12px] border border-[#2C2C2E] bg-[#FFFFFF] p-7 text-[#1D1D1F] shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-9 lg:grid-cols-12 lg:p-10`}
                >
                  <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[6px] border border-[#D2D2D7] text-[#1D1D1F]"
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]">
                        {stage.stageTag}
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

                    <div className="border-t border-[#E5E5EA] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[#86868B]">
                      {stage.outputs}
                    </div>
                  </div>

                  <div className="flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[8px] border border-[#E5E5EA] bg-[#F5F5F7] p-5 sm:min-h-[280px] sm:p-6 lg:col-span-7">
                    <MethodSchematic id={stage.id} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Band 4: Studio Philosophy Pull-Quote (#F5F5F7) */}
        <section className="w-full border-b border-[#D2D2D7] bg-[#F5F5F7]">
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

            <div className="mt-8 flex items-center justify-between border-t border-[#D2D2D7] pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#86868B]">
              <span>SERIF &amp; RULE&nbsp;&nbsp;/&nbsp;&nbsp;MUMBAI STUDIO</span>
              <span>EST. 2026</span>
            </div>
          </div>
        </section>

        {/* Band 5: Common Questions (#faq, #FFFFFF) */}
        <section id="faq" className="w-full bg-[#FFFFFF]">
          <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-10 px-6 py-24 max-md:py-16 sm:px-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:sticky lg:top-[112px] lg:col-span-4">
              <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
                03&nbsp;&nbsp;/&nbsp;&nbsp;FAQ
              </span>
              <h2 className="mt-3 font-sans text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#1D1D1F]">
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
                className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#1D1D1F] transition-colors duration-200 hover:text-[#0071E3]"
              >
                <span>Browse selected work &rarr;</span>
              </TransitionLink>
            </div>

            <div className="divide-y divide-[#D2D2D7] border-y border-[#D2D2D7] lg:col-span-8">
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
            </div>
          </div>
        </section>

        {/* Band 6: Engagement Model Closing Band (#000000 Obsidian) */}
        <section
          data-theme="dark"
          className="w-full border-t border-[#2C2C2E] bg-[#000000] text-[#FFFFFF]"
        >
          <div className="mx-auto max-w-[1160px] px-6 py-24 max-md:py-16 sm:px-10">
            <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#86868B]">
              <span>04&nbsp;&nbsp;/&nbsp;&nbsp;ENGAGEMENT MODEL</span>
              <span>FIXED SCOPE &middot; MILESTONE BILLING</span>
            </div>

            <div className="mt-8 font-sans text-[clamp(3.2rem,9.5vw,8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[#FFFFFF]">
              3-5 Weeks
              <span className="ml-3 font-serif text-[clamp(1.2rem,2.4vw,2rem)] font-normal italic tracking-[-0.01em] text-[#86868B]">
                / typical build
              </span>
            </div>

            <div className="mt-12 flex flex-col justify-between gap-6 border-t border-[#2C2C2E] pt-6 sm:flex-row sm:items-center">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#86868B]">
                AUDIT&nbsp;&nbsp;/&nbsp;&nbsp;IDENTITY&nbsp;&nbsp;/&nbsp;&nbsp;ENGINEERING&nbsp;&nbsp;/&nbsp;&nbsp;HANDOVER
              </span>

              <div className="flex flex-wrap items-center gap-3">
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
                  View selected work
                </TransitionLink>
              </div>
            </div>
          </div>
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
