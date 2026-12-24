export { HERO_FRAMES, type HeroFrame } from "./hero";

export const SITE_CONFIG = {
  wordmark: "SERIF & RULE",
  location: "Mumbai, IN",
  scrollCue: "Scroll to explore",
  heroDescriptor:
    "A multidisciplinary design and web practice building editorial brand systems, UI/UX, and bespoke digital storefronts.",
  cta: {
    label: "Book a call",
    href: "#contact",
  },
} as const;

export const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
] as const;

export const PRACTICE_SECTION = {
  eyebrowLeft: "01 — 03 / CAPABILITIES",
  eyebrowRight: "THREE DISCIPLINES",
  heading: "OUR PRACTICE",
} as const;

export interface CapabilityPillar {
  id: string;
  number: string;
  title: string;
  description: string;
  caption: string;
  alt: string;
  image?: string;
}

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    id: "brand-editorial",
    number: "01",
    title: "Brand & Editorial Direction",
    description:
      "Positioning, visual identity, typography systems, and art direction for D2C labels, founders, and independent artists.",
    caption: "IDENTITY · TYPOGRAPHY · ART DIRECTION",
    alt: "Editorial print and brand identity direction showcase",
    // image: "/images/pillar-01.jpg",
  },
  {
    id: "uiux-architecture",
    number: "02",
    title: "UI/UX & Digital Architecture",
    description:
      "Figma interface design, bespoke Shopify OS 2.0 storefronts, and custom Next.js web builds engineered for clarity and conversion.",
    caption: "FIGMA · SHOPIFY OS 2.0 · NEXT.JS",
    alt: "Interface design and bespoke digital storefront architecture",
    // image: "/images/pillar-02.jpg",
  },
  {
    id: "growth-search",
    number: "03",
    title: "Growth & Search Systems",
    description:
      "Technical SEO, structured metadata, launch campaign assets, and ongoing post-launch brand stewardship.",
    caption: "TECHNICAL SEO · SCHEMA · STEWARDSHIP",
    alt: "Search systems, analytics, and post-launch brand stewardship",
    // image: "/images/pillar-03.jpg",
  },
];

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  index: string;
  slug: string;
  title: string;
  discipline: string;
  platform: string;
  year: string;
  summary: string;
  challenge: string;
  build: string;
  metrics: [ProjectMetric, ProjectMetric, ProjectMetric];
  alt: string;
  image?: string;
  liveUrl?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "huzayms-elixirs",
    index: "01",
    slug: "huzayms-elixirs",
    title: "HUZAYM'S ELIXIRS",
    discipline: "Brand Direction & E-Commerce",
    platform: "Shopify OS 2.0",
    year: "2026",
    summary:
      "Small-batch D2C fragrance house storefront with bespoke metafield architecture, editorial storytelling, and launch visuals.",
    challenge:
      "The label needed a storefront that treated extrait de parfum like an archival print publication rather than a cluttered discount catalog, while keeping mobile checkout friction low.",
    build:
      "Architected a custom Shopify OS 2.0 theme powered by structured fragrance-note metafields, clean editorial product storytelling, and modular launch campaign templates.",
    metrics: [
      { label: "Platform", value: "Shopify OS 2.0" },
      { label: "Architecture", value: "Custom Metafields" },
      { label: "Deliverables", value: "UI, Build & Visuals" },
    ],
    alt: "Huzaym's Elixirs D2C fragrance storefront preview",
    // image: "/images/work-01.jpg",
    liveUrl: "https://huzayms.com",
  },
  {
    id: "al-zaid-perfumes",
    index: "02",
    slug: "al-zaid-perfumes",
    title: "Al Zaid Perfumes",
    discipline: "UI/UX & Storefront Build",
    platform: "Shopify Dawn",
    year: "2026",
    summary:
      "Custom Liquid sections, responsive mobile product pages, and fragrance note imagery built on Shopify OS 2.0.",
    challenge:
      "Stock Dawn sections flattened the distinction between attars, sprays, and gift sets, leaving mobile shoppers scrolling through repetitive product copy.",
    build:
      "Designed and coded custom Liquid blocks for note pyramids, longevity indicators, and streamlined mobile product pages paired with curated scent imagery.",
    metrics: [
      { label: "Base Theme", value: "Shopify Dawn" },
      { label: "Templates", value: "Custom Liquid" },
      { label: "Focus", value: "Mobile Product UX" },
    ],
    alt: "Al Zaid Perfumes Shopify storefront preview",
    // image: "/images/work-02.jpg",
  },
  {
    id: "anitygravity",
    index: "03",
    slug: "anitygravity",
    title: "Anitygravity",
    discipline: "Digital Gallery & Identity",
    platform: "Shopify Vessel",
    year: "2026",
    summary:
      "Minimalist black-and-white online gallery for fine artist Smrita Swarup focused on quiet framing and uncluttered browsing.",
    challenge:
      "Standard commerce chrome competed with charcoal and monochrome works, shrinking the visual breathing room collectors expect when viewing original pieces.",
    build:
      "Stripped the Shopify Vessel layout back to monochrome hairline framing, balanced margins, and calm collection indexing so each artwork holds full focus.",
    metrics: [
      { label: "Client", value: "Smrita Swarup" },
      { label: "Platform", value: "Shopify Vessel" },
      { label: "Direction", value: "Monochrome Gallery" },
    ],
    alt: "Anitygravity minimalist fine art gallery preview",
    // image: "/images/work-03.jpg",
  },
  {
    id: "airsystems-engineers",
    index: "04",
    slug: "airsystems-engineers",
    title: "Airsystems Engineers",
    discipline: "Web Architecture & Brand Logo",
    platform: "Vercel / Web",
    year: "2026",
    summary:
      "Responsive B2B website and visual mark for a Mumbai commercial kitchen and industrial ventilation engineering firm.",
    challenge:
      "Years of technical engineering work were hard for hospitality groups and facility heads to evaluate quickly without a clear capability index or cohesive identity mark.",
    build:
      "Created a sharp geometric logo mark and a responsive B2B web presence organizing ventilation systems, project specs, and direct inquiry flows for commercial buyers.",
    metrics: [
      { label: "Location", value: "Mumbai, IN" },
      { label: "Hosting", value: "Vercel / Web" },
      { label: "Scope", value: "Mark & B2B Site" },
    ],
    alt: "Airsystems Engineers B2B website and logo preview",
    // image: "/images/work-04.jpg",
  },
  {
    id: "b2b-operations-platform",
    index: "05",
    slug: "b2b-operations-platform",
    title: "B2B Operations Web App",
    discipline: "Full-Stack UI/UX & Engineering",
    platform: "Vercel / Next.js",
    year: "2026",
    summary:
      "Fast, structured web application interface designed for clear workflows and legible data density.",
    challenge:
      "Operators needed to review records, track active statuses, and switch between dense tables without visual fatigue or slow page transitions.",
    build:
      "Engineered a clean Next.js interface system with consistent hairline grids, predictable keyboard-friendly workflows, and fast client-side state updates.",
    metrics: [
      { label: "Stack", value: "Vercel / Next.js" },
      { label: "Interface", value: "Dense Data UI" },
      { label: "Scope", value: "UX & Engineering" },
    ],
    alt: "B2B Operations Web App interface preview",
    // image: "/images/work-05.jpg",
  },
  {
    id: "client-portfolio",
    index: "06",
    slug: "client-portfolio",
    title: "Creative Portfolio",
    discipline: "Editorial Design & Motion",
    platform: "Next.js & GSAP",
    year: "2026",
    summary:
      "Custom client portfolio balancing typographic hierarchy, smooth scroll pacing, and responsive project presentation.",
    challenge:
      "The portfolio needed expressive scroll pacing and strong editorial typography without sacrificing load speed or legibility on mobile screens.",
    build:
      "Built a responsive Next.js portfolio paired with calibrated GSAP motion timelines, disciplined grid ratios, and uncluttered case study storytelling.",
    metrics: [
      { label: "Stack", value: "Next.js & GSAP" },
      { label: "Pacing", value: "Scroll Choreography" },
      { label: "Focus", value: "Editorial Layout" },
    ],
    alt: "Creative Portfolio editorial web preview",
    // image: "/images/work-06.jpg",
  },
];

export type StandardIconKey =
  | "smartphone"
  | "search"
  | "gauge"
  | "layers"
  | "type"
  | "barChart"
  | "arrowRightCircle"
  | "fileText";

export interface BaselineStandard {
  index: string;
  title: string;
  description: string;
  icon: StandardIconKey;
}

export const BASELINE_STANDARDS: BaselineStandard[] = [
  {
    index: "01",
    title: "Mobile-First UX",
    description:
      "Layouts, type sizes, and tap targets are designed for phones first, then scaled cleanly across desktop widths.",
    icon: "smartphone",
  },
  {
    index: "02",
    title: "Technical SEO Setup",
    description:
      "Semantic HTML headings, clean URLs, structured metadata, sitemaps, and indexable copy shipped from day one.",
    icon: "search",
  },
  {
    index: "03",
    title: "Speed & Core Web Vitals",
    description:
      "Optimized images, disciplined font loading, and lean scripts keep pages responsive on everyday mobile networks.",
    icon: "gauge",
  },
  {
    index: "04",
    title: "Clean Architecture",
    description:
      "Modular Shopify Liquid sections or typed React components built without bloated plugins or fragile workarounds.",
    icon: "layers",
  },
  {
    index: "05",
    title: "Editorial Typography System",
    description:
      "Consistent type scales, spacing tokens, and hairline rules keep every future page visually aligned.",
    icon: "type",
  },
  {
    index: "06",
    title: "Analytics & Tracking",
    description:
      "Baseline event tracking and search console readiness wired cleanly so performance is measurable after launch.",
    icon: "barChart",
  },
  {
    index: "07",
    title: "Conversion-Ready Flows",
    description:
      "Clear navigation, sharp calls to action, and low-friction inquiry or checkout steps without noisy popups.",
    icon: "arrowRightCircle",
  },
  {
    index: "08",
    title: "Documentation & Handoff",
    description:
      "Concise notes covering content editing, metafields, and deployment so your team can run the site confidently.",
    icon: "fileText",
  },
];

export interface ProcessStep {
  index: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: "01",
    title: "Scope & Audit",
    description:
      "We review your current site, positioning, and goals, then agree on exact deliverables, platform choice, and a clear timeline before design starts.",
  },
  {
    index: "02",
    title: "Design & Build",
    description:
      "Interface systems, responsive layouts, and custom Shopify OS 2.0 or Next.js builds come together in structured review checkpoints with zero guesswork.",
  },
  {
    index: "03",
    title: "Launch & Stewardship",
    description:
      "QA testing, technical SEO verification, analytics setup, and clean handoff documentation get you live, with optional monthly support afterward.",
  },
];

export interface FaqItem {
  question: string;
  headline: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How is pricing structured?",
    headline: "Quoted.",
    answer:
      "Scoped to your deliverables, platform, and timeline. No rigid tiers or padded agency fees.",
  },
  {
    question: "Shopify or custom code?",
    headline: "Both.",
    answer:
      "Shopify OS 2.0 for D2C catalogs and storefronts. Next.js on Vercel for B2B sites, web apps, and portfolios.",
  },
  {
    question: "How long does a build take?",
    headline: "3 to 6 weeks.",
    answer:
      "Focused portfolios ship faster. Custom Shopify builds and multi-page sites typically run four to six weeks.",
  },
  {
    question: "What happens after launch?",
    headline: "Your choice.",
    answer:
      "Every build includes clean handoff docs. Stay on monthly for UI updates, SEO, and social assets, or manage it in-house.",
  },
];

export const PROJECT_FOCUS_OPTIONS = [
  "Shopify Storefront",
  "Custom Web / B2B",
  "UI/UX & Brand Direction",
  "SEO & Retainer",
] as const;

export const CONTACT_INFO = {
  email: "hello@serifandrule.com",
  location: "Mumbai, IN",
  locationFull: "Mumbai, Maharashtra, India",
  timezone: "Asia/Kolkata",
  responseNote: "Replies within one business day.",
  copyright: "© 2026 Serif & Rule",
  capabilities: [
    "Brand Direction",
    "UI/UX & Shopify",
    "B2B & Web Apps",
    "Growth & SEO",
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "LinkedIn", href: "https://linkedin.com" },
    { label: "GitHub", href: "https://github.com" },
  ],
} as const;
