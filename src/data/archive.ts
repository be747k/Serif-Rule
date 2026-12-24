export type ArchiveCategory =
  | "all"
  | "shopify"
  | "b2b"
  | "identity"
  | "social";

export interface ArchiveFilter {
  id: ArchiveCategory;
  label: string;
}

export const ARCHIVE_FILTERS: ArchiveFilter[] = [
  { id: "all", label: "All" },
  { id: "shopify", label: "Shopify" },
  { id: "b2b", label: "B2B & Web" },
  { id: "identity", label: "Identity" },
  { id: "social", label: "Social" },
];

export interface ArchiveVolume {
  id: string;
  vol: string;
  title: string;
  sub: string;
  category: Exclude<ArchiveCategory, "all">;
  categoryLabel: string;
  year: string;
  role: string;
  stack: string;
  spineBg: string;
  spineInk: string;
  coverBg: string;
  coverAccent: string;
  monogram: string;
  liveUrl?: string;
  summary: string;
  spineImage?: string;
  coverImage?: string;
}

export const ARCHIVE_VOLUMES: ArchiveVolume[] = [
  {
    id: "huzayms",
    vol: "01",
    title: "Huzaym's Elixirs",
    sub: "SMALL-BATCH FRAGRANCE / SHOPIFY",
    category: "shopify",
    categoryLabel: "Shopify",
    year: "2026",
    role: "Brand Direction, Storefront & Launch Visuals",
    stack: "Shopify OS 2.0, Custom Liquid",
    spineBg: "#181A1B",
    spineInk: "#EDEBE6",
    coverBg: "#141820",
    coverAccent: "#D4D0C8",
    monogram: "HE",
    liveUrl: "https://huzayms.com",
    summary:
      "Bespoke D2C fragrance storefront featuring custom metafield architecture, editorial storytelling, and product launch visuals for Rose Eclipse, Sapphire Oud, Velvet Smoke, and Mariana Trench.",
    // spineImage: "/images/archive/huzayms-spine.jpg",
    // coverImage: "/images/archive/huzayms-cover.jpg",
  },
  {
    id: "al-zaid",
    vol: "02",
    title: "Al Zaid Perfumes",
    sub: "FRAGRANCE RETAIL / SHOPIFY DAWN",
    category: "shopify",
    categoryLabel: "Shopify",
    year: "2026",
    role: "UI/UX Design & Custom Liquid Sections",
    stack: "Shopify Dawn, Responsive CSS",
    spineBg: "#4E2623",
    spineInk: "#EDEBE6",
    coverBg: "#3D1D1A",
    coverAccent: "#E7DFD3",
    monogram: "AZ",
    summary:
      "Mobile-first storefront rebuild with custom media showcases, sticky add-to-cart controls, and fragrance note imagery covering Classic, Candy Bomb, Hashish, Inara, and Royal.",
    // spineImage: "/images/archive/al-zaid-spine.jpg",
    // coverImage: "/images/archive/al-zaid-cover.jpg",
  },
  {
    id: "anitygravity",
    vol: "03",
    title: "Anitygravity",
    sub: "FINE ART GALLERY / SMIRTA SWARUP",
    category: "identity",
    categoryLabel: "Identity",
    year: "2026",
    role: "Digital Gallery & Identity Direction",
    stack: "Shopify Vessel, Montserrat",
    spineBg: "#141414",
    spineInk: "#F4F2ED",
    coverBg: "#0E0E0E",
    coverAccent: "#EDEBE6",
    monogram: "AG",
    summary:
      "Minimalist black-and-white online gallery designed around quiet framing, disciplined whitespace, and uncluttered artwork viewing for fine artist Smrita Swarup.",
    // spineImage: "/images/archive/anitygravity-spine.jpg",
    // coverImage: "/images/archive/anitygravity-cover.jpg",
  },
  {
    id: "airsystems",
    vol: "04",
    title: "Airsystems Engineers",
    sub: "INDUSTRIAL VENTILATION / B2B WEB",
    category: "b2b",
    categoryLabel: "B2B & Web",
    year: "2026",
    role: "Website Architecture & Brand Mark",
    stack: "Vercel, Responsive Web",
    spineBg: "#24342F",
    spineInk: "#EDEBE6",
    coverBg: "#1B2723",
    coverAccent: "#DCE2DC",
    monogram: "AE",
    summary:
      "Clear, authoritative B2B website and visual identity mark for a Mumbai commercial kitchen and industrial ventilation engineering practice.",
    // spineImage: "/images/archive/airsystems-spine.jpg",
    // coverImage: "/images/archive/airsystems-cover.jpg",
  },
  {
    id: "b2b-platform",
    vol: "05",
    title: "Commercial B2B Build",
    sub: "WEB APPLICATION / VERCEL",
    category: "b2b",
    categoryLabel: "B2B & Web",
    year: "2026",
    role: "UI/UX Design & Front-End Engineering",
    stack: "Next.js, TypeScript, Vercel",
    spineBg: "#1F3FB0",
    spineInk: "#F4F2ED",
    coverBg: "#162E82",
    coverAccent: "#EDEBE6",
    monogram: "B2",
    summary:
      "Fast, structured B2B web platform engineered for clean workflows, scannable service hierarchies, and direct lead conversion.",
    // spineImage: "/images/archive/b2b-platform-spine.jpg",
    // coverImage: "/images/archive/b2b-platform-cover.jpg",
  },
  {
    id: "client-portfolio",
    vol: "06",
    title: "Client Portfolio",
    sub: "EDITORIAL PROFILE / MOTION",
    category: "identity",
    categoryLabel: "Identity",
    year: "2026",
    role: "Art Direction & Interactive Build",
    stack: "Next.js, Motion",
    spineBg: "#CFC9BE",
    spineInk: "#141414",
    coverBg: "#DFD9CE",
    coverAccent: "#141414",
    monogram: "CP",
    summary:
      "Custom personal portfolio structured around disciplined editorial typography, measured scroll pacing, and focused project presentation.",
    // spineImage: "/images/archive/client-portfolio-spine.jpg",
    // coverImage: "/images/archive/client-portfolio-cover.jpg",
  },
  {
    id: "huzayms-campaigns",
    vol: "07",
    title: "Elixir Campaigns",
    sub: "REELS & VISUAL DIRECTION / SOCIAL",
    category: "social",
    categoryLabel: "Social",
    year: "2026",
    role: "Creative Direction & Social Assets",
    stack: "9:16 Video, Editorial Stills",
    spineBg: "#2A3240",
    spineInk: "#EDEBE6",
    coverBg: "#1E2530",
    coverAccent: "#E2DED5",
    monogram: "EC",
    summary:
      "Commercial product imagery, backlit bottle reels, and structured Instagram creative systems crafted for small-batch fragrance launches.",
    // spineImage: "/images/archive/huzayms-campaigns-spine.jpg",
    // coverImage: "/images/archive/huzayms-campaigns-cover.jpg",
  },
  {
    id: "social-systems",
    vol: "08",
    title: "Social & Identity",
    sub: "CONTENT DIRECTION / MANAGEMENT",
    category: "social",
    categoryLabel: "Social",
    year: "2026",
    role: "Ongoing Brand Stewardship",
    stack: "Editorial Grids, Copy Systems",
    spineBg: "#6A655D",
    spineInk: "#F4F2ED",
    coverBg: "#534F49",
    coverAccent: "#F4F2ED",
    monogram: "SI",
    summary:
      "Consistent monthly social direction, visual grid curation, and concise copywriting tailored to maintain brand authority post-launch.",
    // spineImage: "/images/archive/social-systems-spine.jpg",
    // coverImage: "/images/archive/social-systems-cover.jpg",
  },
];
