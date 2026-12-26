export type PricingCurrency = "INR" | "USD";
export type EngagementTab = "one-time" | "retainer";

export interface MoneyPair {
  INR: string;
  USD: string;
}

export interface OneTimeScope {
  index: string;
  title: string;
  price: MoneyPair;
  timeline: string;
  summary: string;
  includes: string[];
  featured?: boolean;
}

export interface SprintScope {
  title: string;
  summary: string;
  price: MoneyPair;
  timeline: string;
}

export interface RetainerTier {
  index: string;
  title: string;
  price: MoneyPair;
  summary: string;
  includes: string[];
  featured?: boolean;
}

export interface MilestoneRow {
  percent: string;
  stage: string;
  detail: string;
}

export const ONE_TIME_SCOPES: readonly OneTimeScope[] = [
  {
    index: "01",
    title: "Brand Starter",
    price: { INR: "₹15,000", USD: "$350" },
    timeline: "1 to 2 weeks",
    summary:
      "Visual identity and product assets for new brands preparing to launch.",
    includes: [
      "Logo, color system, and typography rules",
      "Founding brand story and core messaging",
      "8 to 10 AI-directed product visuals",
      "Brand guideline handover for web and social",
    ],
  },
  {
    index: "02",
    title: "Custom Storefront or Site",
    price: { INR: "₹30,000", USD: "$750" },
    timeline: "2 to 4 weeks",
    featured: true,
    summary:
      "Mobile-first Shopify OS 2.0 store or custom Next.js website built in clean code.",
    includes: [
      "Responsive mobile-first UI across all devices",
      "Custom Shopify Liquid sections (no paid UI apps)",
      "Structured product listings and clean navigation",
      "Custom SEO metadata, analytics, and Meta/Google sync",
    ],
  },
  {
    index: "03",
    title: "Brand + Store Launch",
    price: { INR: "₹45,000", USD: "$1,100" },
    timeline: "3 to 5 weeks",
    summary:
      "Complete from-zero launch covering identity, visuals, storefront, and social kickoff.",
    includes: [
      "Full brand identity, logo, and AI product photography",
      "Custom Liquid storefront with Watch & Buy section",
      "Instagram launch posts and reel visual system",
      "Analytics, custom SEO, and multi-channel setup",
    ],
  },
];

export const SPRINT_SCOPE: SprintScope = {
  title: "Single Custom Section Sprint",
  summary:
    "Need one custom Liquid module (Watch & Buy, PDP revamp, or speed cleanup) without a full rebuild?",
  price: { INR: "From ₹8,000", USD: "From $200" },
  timeline: "3 to 5 days",
};

export const RETAINER_TIERS: readonly RetainerTier[] = [
  {
    index: "01",
    title: "Studio Partner",
    price: { INR: "₹12,000", USD: "$300" },
    summary:
      "Dedicated design and Liquid/Next.js engineering for active stores shipping regular drops.",
    includes: [
      "New custom Shopify sections and page updates",
      "Collection launches, banners, and product uploads",
      "Mobile QA, bug fixes, and speed checks",
      "Weekly delivery with direct async communication",
    ],
  },
  {
    index: "02",
    title: "Studio + Growth Partner",
    price: { INR: "₹22,000", USD: "$550" },
    featured: true,
    summary:
      "Full studio engineering paired with ongoing visual production and conversion work.",
    includes: [
      "Everything in Studio Partner",
      "AI product photography for new launches and SKUs",
      "Monthly Instagram posts and short-form reel visuals",
      "Product page conversion, SEO, and analytics reviews",
    ],
  },
];

export const MILESTONE_LEDGER: readonly MilestoneRow[] = [
  {
    percent: "50%",
    stage: "Kickoff & Direction",
    detail: "Locks your build slot, brand direction, and responsive layouts.",
  },
  {
    percent: "30%",
    stage: "Staging Approval",
    detail:
      "Due once you review the working build on your own phone and desktop.",
  },
  {
    percent: "20%",
    stage: "Launch & Ownership",
    detail: "Live domain deploy, repository handover, and post-launch QA.",
  },
];

export const PLATFORM_FEE_NOTE =
  "Third-party platform fees (Shopify plans, domain registration, payment gateways) are billed directly to your own accounts.";
