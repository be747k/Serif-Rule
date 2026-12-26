"use client";

import {
  Camera,
  CheckCircle2,
  Clapperboard,
  Code2,
  Frame,
  Gauge,
  Globe,
  Layers,
  LayoutTemplate,
  PenTool,
  PlaySquare,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { TransitionLink } from "@/components/PageTransition";
import SectionReveal from "@/components/SectionReveal";

interface CapabilitiesMarqueeProps {
  prefersReduced: boolean;
}

interface MarqueeTile {
  label: string;
  Icon: LucideIcon;
}

const ROW_ONE_TILES: readonly MarqueeTile[] = [
  { label: "Brand Identity & Logos", Icon: PenTool },
  { label: "Mobile-First UI/UX", Icon: Smartphone },
  { label: "Shopify OS 2.0 Storefronts", Icon: ShoppingBag },
  { label: "AI Product Photography", Icon: Camera },
  { label: "High-Conversion Product Pages", Icon: LayoutTemplate },
  { label: "Editorial Art Direction", Icon: Frame },
  { label: "Instagram Posts & Reels", Icon: Clapperboard },
];

const ROW_TWO_TILES: readonly MarqueeTile[] = [
  { label: "Custom Shopify Liquid", Icon: Code2 },
  { label: "Zero Paid App Bloat", Icon: ShieldCheck },
  { label: "Watch & Buy Sections", Icon: PlaySquare },
  { label: "Next.js & B2B Web Apps", Icon: Layers },
  { label: "Core Web Vitals & Speed", Icon: Gauge },
  { label: "Custom SEO & Schema", Icon: Search },
  { label: "Meta & Google Sales Channels", Icon: Globe },
  { label: "Real-Device QA & Handover", Icon: CheckCircle2 },
];

function CapabilityTile({ label, Icon }: MarqueeTile) {
  return (
    <div className="group/tile flex shrink-0 select-none items-center gap-3.5 rounded-[6px] border border-[#E5E5EA] bg-[#F5F5F7] px-5 py-3.5 transition-colors duration-200 hover:border-[#1D1D1F] sm:px-6 sm:py-4">
      <Icon
        className="h-[17px] w-[17px] shrink-0 text-[#6E6E73] transition-colors duration-200 group-hover/tile:text-[#0071E3]"
        strokeWidth={1.5}
      />
      <span className="whitespace-nowrap font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F]">
        {label}
      </span>
    </div>
  );
}

export default function CapabilitiesMarquee({
  prefersReduced,
}: CapabilitiesMarqueeProps) {
  return (
    <section
      id="capabilities"
      className="w-full overflow-hidden border-t border-[#D2D2D7] bg-[#FFFFFF] py-24 max-md:py-16"
    >
      {/* Top Split Header */}
      <SectionReveal>
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-end gap-6 px-6 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-14">
          <div className="lg:col-span-6">
            <h2 className="font-sans text-[clamp(2.1rem,4.2vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-[#1D1D1F]">
              Design and code,
              <br />
              <span className="font-serif font-normal italic">
                under one roof.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[15.5px] leading-[1.65] text-[#6E6E73]">
              Whether we are building a fragrance brand from scratch or
              engineering a custom B2B web app, every layer is handled in-house.
              Identity, custom Liquid, mobile ergonomics, SEO, and sales
              channels are built together from day one.
            </p>
            <TransitionLink
              href="/process"
              data-cursor="link"
              className="mt-4 inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-[#0071E3] underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              <span>Explore our process &rarr;</span>
            </TransitionLink>
          </div>
        </div>
      </SectionReveal>

      {/* Dual Opposing Marquee Rows (or static wrapped grid for reduced motion) */}
      {prefersReduced ? (
        <div className="mx-auto mt-14 flex max-w-[1280px] flex-wrap justify-center gap-3.5 px-6 max-md:mt-10 sm:px-10 lg:px-14">
          {[...ROW_ONE_TILES, ...ROW_TWO_TILES].map((tile) => (
            <CapabilityTile
              key={tile.label}
              label={tile.label}
              Icon={tile.Icon}
            />
          ))}
        </div>
      ) : (
        <div className="serif-marquee-mask relative mt-14 space-y-3.5 max-md:mt-10">
          {/* Row 1: Scrolls Left */}
          <div className="group overflow-hidden">
            <div className="serif-marquee-left flex w-max will-change-transform group-hover:[animation-play-state:paused]">
              <div className="flex shrink-0 items-center gap-3.5 pr-3.5">
                {ROW_ONE_TILES.map((tile) => (
                  <CapabilityTile
                    key={`r1a-${tile.label}`}
                    label={tile.label}
                    Icon={tile.Icon}
                  />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="flex shrink-0 items-center gap-3.5 pr-3.5"
              >
                {ROW_ONE_TILES.map((tile) => (
                  <CapabilityTile
                    key={`r1b-${tile.label}`}
                    label={tile.label}
                    Icon={tile.Icon}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: Scrolls Right */}
          <div className="group overflow-hidden">
            <div className="serif-marquee-right flex w-max will-change-transform group-hover:[animation-play-state:paused]">
              <div className="flex shrink-0 items-center gap-3.5 pr-3.5">
                {ROW_TWO_TILES.map((tile) => (
                  <CapabilityTile
                    key={`r2a-${tile.label}`}
                    label={tile.label}
                    Icon={tile.Icon}
                  />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="flex shrink-0 items-center gap-3.5 pr-3.5"
              >
                {ROW_TWO_TILES.map((tile) => (
                  <CapabilityTile
                    key={`r2b-${tile.label}`}
                    label={tile.label}
                    Icon={tile.Icon}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
