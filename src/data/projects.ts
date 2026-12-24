export type WorkCategory =
  | "Shopify & D2C"
  | "Web & B2B"
  | "Brand & Editorial";

export const WORK_CATEGORIES = [
  "All",
  "Shopify & D2C",
  "Web & B2B",
  "Brand & Editorial",
] as const;

export type WorkFilter = (typeof WORK_CATEGORIES)[number];

export interface Project {
  id: string;
  index: string;
  title: string;
  shortMark: string;
  sub: string;
  platform: string;
  shortPlatform: string;
  workCategory: WorkCategory;
  shortDeliverables: string;
  year: string;
  role: string;
  cardBg: string;
  cardInk: string;
  cardMuted: string;
  cardBorder: string;
  isDark: boolean;
  liveUrl?: string;
  synopsis: string;
  deliverables: [string, string, string];
  image?: string;
  fullImage?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "huzayms",
    index: "01",
    title: "HUZAYM'S ELIXIRS",
    shortMark: "Huzaym's",
    sub: "BRAND DIRECTION & E-COMMERCE / SHOPIFY OS 2.0",
    platform: "Shopify OS 2.0",
    shortPlatform: "SHOPIFY",
    workCategory: "Shopify & D2C",
    shortDeliverables: "STOREFRONT / METAFIELDS / BRAND DIRECTION",
    year: "2026",
    role: "Storefront, Metafields & Launch Visuals",
    cardBg: "#000000",
    cardInk: "#FFFFFF",
    cardMuted: "#86868B",
    cardBorder: "#2C2C2E",
    isDark: true,
    liveUrl: "https://huzayms.com",
    synopsis:
      "Bespoke D2C fragrance storefront built around custom metafield architecture, restrained editorial storytelling, and launch visuals for Rose Eclipse, Sapphire Oud, Velvet Smoke, and Mariana Trench.",
    deliverables: [
      "Custom metafield scent architecture",
      "Editorial product storytelling and layout",
      "9:16 launch visual and campaign direction",
    ],
    image: "/images/huzayms-elixirs.png",
    fullImage: "/images/huzayms-elixirs2.png",
  },
  {
    id: "al-zaid",
    index: "02",
    title: "Al Zaid Perfumes",
    shortMark: "Al Zaid",
    sub: "UI/UX & STOREFRONT BUILD / SHOPIFY DAWN",
    platform: "Shopify Dawn",
    shortPlatform: "DAWN",
    workCategory: "Shopify & D2C",
    shortDeliverables: "LIQUID SECTIONS / RESPONSIVE UI / ART DIRECTION",
    year: "2026",
    role: "Custom Liquid Sections & Responsive UI",
    cardBg: "#F5F5F7",
    cardInk: "#1D1D1F",
    cardMuted: "#6E6E73",
    cardBorder: "#D2D2D7",
    isDark: false,
    synopsis:
      "Mobile-first storefront customization featuring tailored Liquid sections, responsive media aspect ratios, and fragrance note imagery across Classic, Candy Bomb, Hashish, Inara, and Royal.",
    deliverables: [
      "Custom Liquid homepage and PDP sections",
      "Mobile-first responsive aspect ratios",
      "Fragrance note visual direction",
    ],
    image: "/images/al-zaid.png",
    fullImage: "/images/al-zaid2.png",
  },
  {
    id: "anitygravity",
    index: "03",
    title: "Anitygravity",
    shortMark: "Anitygravity",
    sub: "DIGITAL GALLERY & IDENTITY / FINE ART",
    platform: "Shopify Vessel",
    shortPlatform: "VESSEL",
    workCategory: "Shopify & D2C",
    shortDeliverables: "GALLERY SYSTEM / VESSEL THEME / TYPOGRAPHY",
    year: "2026",
    role: "Gallery Direction & Typography",
    cardBg: "#1D1D1F",
    cardInk: "#FFFFFF",
    cardMuted: "#86868B",
    cardBorder: "#3A3A3C",
    isDark: true,
    synopsis:
      "Minimalist black-and-white online gallery crafted for fine artist Smrita Swarup, structured around quiet framing, Montserrat typography, and distraction-free artwork browsing.",
    deliverables: [
      "Monochrome gallery hierarchy on Vessel",
      "Custom homepage art framing sections",
      "Minimal catalog browsing flow",
    ],
    image: "/images/art-store.png",
    fullImage: "/images/art-store2.png",
  },
  {
    id: "airsystems",
    index: "04",
    title: "Airsystems Engineers",
    shortMark: "Airsystems",
    sub: "B2B WEBSITE & BRAND MARK / VERCEL",
    platform: "Vercel / Web",
    shortPlatform: "VERCEL",
    workCategory: "Web & B2B",
    shortDeliverables: "B2B ARCHITECTURE / BRAND MARK / VERCEL DEPLOY",
    year: "2026",
    role: "Web Architecture & Brand Identity",
    cardBg: "#F5F5F7",
    cardInk: "#1D1D1F",
    cardMuted: "#6E6E73",
    cardBorder: "#D2D2D7",
    isDark: false,
    synopsis:
      "Responsive B2B website and visual brand mark for a Mumbai commercial kitchen and industrial ventilation engineering practice, built for clarity and fast buyer inquiry.",
    deliverables: [
      "Responsive B2B information architecture",
      "Brand logo mark and typographic system",
      "Vercel deployment and lead flow",
    ],
    image: "/images/airsystems.png",
    fullImage: "/images/airsystems2.png",
  },
  {
    id: "b2b-platform",
    index: "05",
    title: "B2B Operations Web App",
    shortMark: "Operations",
    sub: "FULL-STACK UI/UX / VERCEL & NEXT.JS",
    platform: "Vercel / Next.js",
    shortPlatform: "NEXT.JS",
    workCategory: "Web & B2B",
    shortDeliverables: "NEXT.JS UI / WORKFLOW DESIGN / RESPONSIVE STATES",
    year: "2026",
    role: "Interface Design & Front-End Build",
    cardBg: "#000000",
    cardInk: "#FFFFFF",
    cardMuted: "#86868B",
    cardBorder: "#2C2C2E",
    isDark: true,
    synopsis:
      "Structured B2B web application interface built for clear workflows, fast navigation, and readable data presentation without visual noise.",
    deliverables: [
      "Modular Next.js component architecture",
      "Clean workflow and data layout",
      "Responsive desktop and mobile states",
    ],
    // image: "/images/projects/b2b-platform.jpg",
  },
  {
    id: "client-portfolio",
    index: "06",
    title: "Client Portfolio",
    shortMark: "Portfolio",
    sub: "EDITORIAL DESIGN & MOTION / NEXT.JS",
    platform: "Next.js & GSAP",
    shortPlatform: "MOTION",
    workCategory: "Brand & Editorial",
    shortDeliverables: "EDITORIAL GRID / SCROLL MOTION / CASE STUDIES",
    year: "2026",
    role: "Art Direction & Interactive Build",
    cardBg: "#F5F5F7",
    cardInk: "#1D1D1F",
    cardMuted: "#6E6E73",
    cardBorder: "#D2D2D7",
    isDark: false,
    synopsis:
      "Custom client portfolio balancing expressive editorial typography, measured scroll pacing, and uncluttered project presentation.",
    deliverables: [
      "Editorial type hierarchy and grid",
      "Smooth scroll and reveal choreography",
      "Focused case study layout",
    ],
    image: "/images/portfolio.png",
    fullImage: "/images/portfolio2.png",
  },
];

export const INQUIRY_FOCUS_OPTIONS = [
  "Shopify Storefront",
  "B2B / Custom Web",
  "Identity & Art Direction",
  "SEO & Retainer",
] as const;

export const SITE_CONTACT = {
  brand: "SERIF & RULE",
  email: "hello@serifandrule.com",
  location: "Mumbai, IN",
  locationFull: "Mumbai, Maharashtra, India",
  timezone: "Asia/Kolkata",
  responseNote: "Replies within one business day.",
  copyright: "© 2026 Serif & Rule",
  socials: [
    { label: "IG", href: "https://instagram.com" },
    { label: "LI", href: "https://linkedin.com" },
    { label: "GH", href: "https://github.com" },
  ],
} as const;
