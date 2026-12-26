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

export interface CaseStudyHighlight {
  index: string;
  title: string;
  detail: string;
}

export interface CaseStudySpecs {
  client: string;
  industry: string;
  services: string;
  stack: string;
  channels: string;
  year: string;
}

export interface CaseStudyMediaImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface CaseStudyMedia {
  type: "single" | "mobile-pair" | "callout";
  images?: CaseStudyMediaImage[];
  caption?: string;
  calloutTitle?: string;
  calloutBody?: string;
  calloutTag?: string;
}

export interface CaseStudyBullet {
  label: string;
  detail: string;
}

export interface CaseStudySection {
  id: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  bullets?: CaseStudyBullet[];
  media?: CaseStudyMedia;
}

export interface ProjectCaseStudy {
  headline: string;
  intro: string;
  liveUrl?: string;
  highlights: [CaseStudyHighlight, CaseStudyHighlight, CaseStudyHighlight];
  specs: CaseStudySpecs;
  heroImage?: string;
  sections: CaseStudySection[];
}

export interface Project {
  id: string;
  slug: string;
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
  caseStudy: ProjectCaseStudy;
}

export const PROJECTS: Project[] = [
  {
    id: "huzayms",
    slug: "huzayms-elixirs",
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
    caseStudy: {
      headline:
        "Building a fragrance brand & custom Shopify storefront from scratch.",
      intro:
        "We created Huzaym's Elixirs from zero: brand identity, AI-directed product photography, a fast mobile-first Shopify storefront written in custom Liquid, and live sales channels across Instagram, Facebook, and Google.",
      liveUrl: "https://huzayms.com",
      highlights: [
        {
          index: "01",
          title: "Brand to Production",
          detail:
            "Identity, logo, color system, product visuals, and storefront shipped as one cohesive system.",
        },
        {
          index: "02",
          title: "Zero Paid App Bloat",
          detail:
            "Watch & Buy and interactive storefront modules coded directly in custom Shopify Liquid.",
        },
        {
          index: "03",
          title: "Multi-Channel Ready",
          detail:
            "Analytics, custom SEO, Meta (Instagram + Facebook), and Google sales channels wired from launch.",
        },
      ],
      specs: {
        client: "Huzaym's Elixirs",
        industry: "D2C Fragrance / Luxury Retail",
        services:
          "Brand Identity / AI Product Photography / Shopify Liquid Development / Social Content / SEO & Analytics",
        stack: "Shopify OS 2.0 / Custom Liquid / HTML, CSS, JS / Custom SEO Schema",
        channels:
          "Web Storefront / Instagram & Facebook Shop / Google Sales Channel",
        year: "2026",
      },
      heroImage: "/images/huzayms-elixirs.png",
      sections: [
        {
          id: "identity-story",
          eyebrow: "01 / IDENTITY & STORY",
          title: "Brand identity & visual direction",
          paragraphs: [
            "Huzaym's needed a distinct visual presence before a single bottle went online. We defined the color palette, designed the brand logo, wrote the founding brand story, and directed AI-generated product photography tailored to each fragrance profile so every bottle looked cohesive across web and social.",
          ],
          bullets: [
            {
              label: "Logo & Color System",
              detail:
                "Built a restrained editorial palette and custom wordmark engineered to hold crisp contrast on glass labels, dark banners, and mobile product cards.",
            },
            {
              label: "AI Product Photography",
              detail:
                "Produced studio-lit bottle visuals and campaign compositions without traditional studio overhead, keeping lighting, reflections, and framing consistent across the catalog.",
            },
            {
              label: "Brand Story & Copy",
              detail:
                "Structured the storefront copy and narrative pages around direct, human storytelling rather than generic fragrance cliches.",
            },
          ],
          media: {
            type: "single",
            images: [
              {
                src: "/images/projects/huzayms/identity.jpg",
                alt: "Huzaym's Elixirs brand identity, logo, and bottle visuals",
              },
            ],
            caption:
              "Brand logo, color tokens, and AI-directed bottle visuals built for web and social.",
          },
        },
        {
          id: "custom-engineering",
          eyebrow: "02 / CUSTOM ENGINEERING",
          title: "All custom Liquid, zero paid app bloat",
          paragraphs: [
            "Third-party Shopify apps routinely inject heavy JavaScript bundles, slow down mobile browsing, and pile up recurring monthly fees. We wrote the storefront sections directly in custom Shopify Liquid so the brand owns the code and keeps load times fast.",
          ],
          bullets: [
            {
              label: "Custom Watch & Buy Section",
              detail:
                "Engineered a native shoppable video section directly in Liquid, letting visitors preview reels and add fragrances straight to cart without paying for external video-commerce apps.",
            },
            {
              label: "Modular Liquid Architecture",
              detail:
                "Built every homepage section, announcement, and product block as clean theme-editor sections so updates happen in minutes without touching code.",
            },
            {
              label: "Clean DOM & Zero Broken Links",
              detail:
                "Audited every collection route, product handle, footer link, and navigation state to eliminate dead paths and layout shifts.",
            },
          ],
          media: {
            type: "single",
            images: [
              {
                src: "/images/projects/huzayms/watch-and-buy.jpg",
                alt: "Custom Shopify Liquid Watch & Buy section for Huzaym's Elixirs",
              },
            ],
            caption:
              "Custom-coded Liquid Watch & Buy section replacing paid third-party Shopify apps.",
          },
        },
        {
          id: "ux-conversion",
          eyebrow: "03 / UX & CONVERSION",
          title: "Mobile-first storefront & product listings",
          paragraphs: [
            "Most fragrance discovery happens on phones straight from Instagram reels. We built the entire storefront mobile-first, tuning scroll rhythm, product listing clarity, and touch ergonomics across iOS, Android, tablet, and desktop.",
          ],
          bullets: [
            {
              label: "High-Conversion Product Listings",
              detail:
                "Structured every product page with scannable note breakdowns, clean image carousels, clear pricing, and frictionless add-to-cart flows.",
            },
            {
              label: "Smooth Scroll & Device Optimization",
              detail:
                "Tuned transitions, image sizing, and responsive spacing across every viewport width so browsing feels fluid rather than heavy.",
            },
          ],
          media: {
            type: "mobile-pair",
            images: [
              {
                src: "/images/projects/huzayms/mobile-pdp.jpg",
                alt: "Huzaym's Elixirs mobile product detail page",
              },
              {
                src: "/images/projects/huzayms/mobile-grid.jpg",
                alt: "Huzaym's Elixirs mobile catalog grid",
              },
            ],
            caption:
              "Mobile-first product page and catalog layout optimized for thumb navigation from social traffic.",
          },
        },
        {
          id: "growth-distribution",
          eyebrow: "04 / GROWTH & DISTRIBUTION",
          title: "Social content, sales channels & SEO",
          paragraphs: [
            "A storefront alone does not drive revenue. Alongside the website, we produced the Instagram post and reel system and connected the store directly to Meta and Google commerce channels with clean tracking.",
          ],
          bullets: [
            {
              label: "Instagram Posts & Reels",
              detail:
                "Created a matching social visual language for launches, note spotlights, and short-form video reels feeding directly into the storefront.",
            },
            {
              label: "Meta & Google Sales Points",
              detail:
                "Configured Instagram Shopping, Facebook catalog sync, and Google sales channels so products stay synced automatically across discovery surfaces.",
            },
            {
              label: "Custom SEO & Analytics",
              detail:
                "Set up structured metadata, clean semantic headings, sitemap indexing, and storefront analytics to track traffic, conversions, and channel performance.",
            },
          ],
          media: {
            type: "single",
            images: [
              {
                src: "/images/projects/huzayms/social-content.jpg",
                alt: "Huzaym's Elixirs Instagram posts and reel content system",
              },
            ],
            caption:
              "Instagram posts and reel direction synced directly with Meta and Google commerce feeds.",
          },
        },
      ],
    },
  },
  {
    id: "al-zaid",
    slug: "al-zaid-perfumes",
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
    caseStudy: {
      headline:
        "Tailoring a mobile-first Shopify Dawn storefront for fragrance retail.",
      intro:
        "Al Zaid Perfumes needed custom Liquid layout control and crisp responsive imagery across its core collection. We extended Shopify Dawn with modular sections and structured fragrance note presentation without sacrificing storefront speed.",
      highlights: [
        {
          index: "01",
          title: "Custom Dawn Sections",
          detail:
            "Extended the Dawn theme with tailored homepage and product-page sections managed directly in the theme editor.",
        },
        {
          index: "02",
          title: "Responsive Aspect Control",
          detail:
            "Calibrated mobile-first media aspect ratios so bottle framing stays balanced across every phone and desktop screen.",
        },
        {
          index: "03",
          title: "Catalog Visual Direction",
          detail:
            "Unified fragrance note imagery across Classic, Candy Bomb, Hashish, Inara, and Royal.",
        },
      ],
      specs: {
        client: "Al Zaid Perfumes",
        industry: "D2C Fragrance / Retail",
        services:
          "UI/UX Design / Custom Liquid Sections / Responsive Art Direction",
        stack: "Shopify Dawn / Custom Liquid / HTML, CSS, JS",
        channels: "Web Storefront / Mobile Commerce",
        year: "2026",
      },
      heroImage: "/images/al-zaid.png",
      sections: [
        {
          id: "liquid-sections",
          eyebrow: "01 / STOREFRONT BUILD",
          title: "Custom Liquid homepage and PDP sections",
          paragraphs: [
            "Rather than layering third-party page builders onto Shopify Dawn, we authored bespoke Liquid sections for hero storytelling, collection merchandising, and product detail blocks. Store managers can update banners, featured scents, and notes cleanly inside the native Shopify editor.",
          ],
          bullets: [
            {
              label: "Native Theme Controls",
              detail:
                "Exposed spacing, typography, and media selectors directly inside section schemas for fast catalog updates.",
            },
            {
              label: "Zero Builder Overhead",
              detail:
                "Kept page markup lean and fast to parse on mobile connections.",
            },
          ],
        },
        {
          id: "responsive-ui",
          eyebrow: "02 / RESPONSIVE UI",
          title: "Mobile-first framing and aspect ratios",
          paragraphs: [
            "We tuned aspect-ratio rules and touch spacing across mobile, tablet, and desktop breakpoints so product cards, banners, and fragrance notes stay legible and uncluttered at every width.",
          ],
        },
        {
          id: "visual-direction",
          eyebrow: "03 / ART DIRECTION",
          title: "Cohesive fragrance note presentation",
          paragraphs: [
            "Across Classic, Candy Bomb, Hashish, Inara, and Royal, each bottle and scent note received consistent lighting and visual hierarchy to simplify side-by-side comparison for first-time buyers.",
          ],
        },
      ],
    },
  },
  {
    id: "anitygravity",
    slug: "anitygravity",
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
    caseStudy: {
      headline:
        "Designing a quiet monochrome online gallery for fine art.",
      intro:
        "Crafted for fine artist Smrita Swarup, Anitygravity replaces crowded e-commerce chrome with restrained black-and-white framing so each artwork holds full visual focus on Shopify Vessel.",
      highlights: [
        {
          index: "01",
          title: "Monochrome Hierarchy",
          detail:
            "Stripped back competing interface accents so color exists solely inside the paintings.",
        },
        {
          index: "02",
          title: "Custom Framing Sections",
          detail:
            "Built custom Vessel sections tuned for wide and vertical artwork proportions without awkward cropping.",
        },
        {
          index: "03",
          title: "Distraction-Free Browsing",
          detail:
            "Simplified collection filtering and inquiry paths so collectors move cleanly from view to purchase.",
        },
      ],
      specs: {
        client: "Anitygravity / Smrita Swarup",
        industry: "Fine Art / Digital Gallery",
        services:
          "Gallery Direction / Typography System / Shopify Vessel Build",
        stack: "Shopify Vessel / Custom Sections / Montserrat Typography",
        channels: "Online Art Gallery / Collector Storefront",
        year: "2026",
      },
      heroImage: "/images/art-store.png",
      sections: [
        {
          id: "gallery-hierarchy",
          eyebrow: "01 / VISUAL DIRECTION",
          title: "Monochrome framing built for color-rich work",
          paragraphs: [
            "An online gallery fails when buttons, badges, and loud backgrounds compete with the art itself. We built a disciplined black-and-white palette paired with Montserrat typography to echo the neutrality of a physical viewing room.",
          ],
        },
        {
          id: "vessel-sections",
          eyebrow: "02 / THEME ARCHITECTURE",
          title: "Custom homepage art framing sections",
          paragraphs: [
            "Using Shopify Vessel as a foundation, we built flexible exhibition rows and framed hero plates that respect each piece's native proportions across desktop and mobile viewports.",
          ],
        },
        {
          id: "catalog-flow",
          eyebrow: "03 / COLLECTOR UX",
          title: "Minimal catalog browsing flow",
          paragraphs: [
            "Navigation, collection sorting, and artwork detail pages were stripped down to dimensions, medium, availability, and acquisition actions for calm, confident browsing.",
          ],
        },
      ],
    },
  },
  {
    id: "airsystems",
    slug: "airsystems-engineers",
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
    caseStudy: {
      headline:
        "Modernizing a Mumbai industrial engineering brand for B2B buyers.",
      intro:
        "Airsystems Engineers supplies commercial kitchen and industrial ventilation systems across India. We designed a sharp new brand mark and built a fast, clear B2B website deployed on Vercel to convert procurement inquiries.",
      highlights: [
        {
          index: "01",
          title: "Clear B2B Architecture",
          detail:
            "Reorganized services, systems, and sector capabilities so commercial buyers find specs fast.",
        },
        {
          index: "02",
          title: "Industrial Brand Mark",
          detail:
            "Created a crisp logo mark and typographic system suited for both digital screens and engineering proposals.",
        },
        {
          index: "03",
          title: "Fast Inquiry Flow",
          detail:
            "Deployed on Vercel with direct RFQ contact pathways built for mobile and desktop procurement teams.",
        },
      ],
      specs: {
        client: "Airsystems Engineers",
        industry: "Commercial Ventilation / B2B Engineering",
        services:
          "B2B Information Architecture / Brand Identity / Web Development",
        stack: "Modern Web / Vercel / Responsive UI",
        channels: "Corporate B2B Website / Direct Inquiry Funnel",
        year: "2026",
      },
      heroImage: "/images/airsystems.png",
      sections: [
        {
          id: "information-architecture",
          eyebrow: "01 / B2B ARCHITECTURE",
          title: "Structuring technical capabilities for fast scanning",
          paragraphs: [
            "Commercial kitchen contractors and facility managers evaluate engineering partners quickly. We replaced dense brochures with structured service sections, project highlights, and clear capability breakdowns.",
          ],
        },
        {
          id: "brand-mark",
          eyebrow: "02 / IDENTITY",
          title: "Brand logo mark and typographic system",
          paragraphs: [
            "A sharp geometric mark and disciplined sans/mono typography give Airsystems Engineers consistent credibility across web headers, pitch decks, and site signage.",
          ],
        },
        {
          id: "deployment-leads",
          eyebrow: "03 / DELIVERY",
          title: "Vercel deployment and buyer lead flow",
          paragraphs: [
            "Hosted on Vercel for reliable speed across India, every key service page routes naturally into direct inquiry actions without unnecessary form friction.",
          ],
        },
      ],
    },
  },
  {
    id: "b2b-platform",
    slug: "b2b-operations-app",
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
    caseStudy: {
      headline:
        "Designing a calm, modular Next.js interface for daily B2B operations.",
      intro:
        "Operational software quickly becomes unusable when every screen fights for attention. We designed and engineered a clean Next.js web application prioritizing readable tables, predictable navigation, and consistent responsive states.",
      highlights: [
        {
          index: "01",
          title: "Modular Components",
          detail:
            "Built a reusable Next.js UI system so new operational views inherit consistent layout and spacing.",
        },
        {
          index: "02",
          title: "Readable Workflows",
          detail:
            "Focused hierarchy on status, actions, and tabular clarity instead of decorative widgets.",
        },
        {
          index: "03",
          title: "Cross-Device Ready",
          detail:
            "Engineered responsive desktop and mobile states so teams can monitor tasks from the office or field.",
        },
      ],
      specs: {
        client: "Confidential B2B Partner",
        industry: "B2B SaaS / Operations",
        services:
          "Product UI/UX / Next.js Architecture / Front-End Engineering",
        stack: "Next.js / TypeScript / Tailwind CSS / Vercel",
        channels: "Web Application / Internal Operations Portal",
        year: "2026",
      },
      heroImage: undefined,
      sections: [
        {
          id: "component-architecture",
          eyebrow: "01 / ARCHITECTURE",
          title: "Modular Next.js component foundation",
          paragraphs: [
            "We structured shared layout shells, form controls, and data views as strongly typed Next.js components so feature additions stay predictable and maintainable.",
          ],
        },
        {
          id: "workflow-clarity",
          eyebrow: "02 / INTERFACE DESIGN",
          title: "Clear workflows and readable data density",
          paragraphs: [
            "By using consistent hairline dividers, restrained color signaling, and tabular numerals, high-density screens remain comfortable during long operational shifts.",
          ],
        },
        {
          id: "responsive-states",
          eyebrow: "03 / RESPONSIVENESS",
          title: "Consistent desktop and mobile states",
          paragraphs: [
            "Every drawer, table overflow pattern, loading skeleton, and empty state was designed intentionally for both wide monitors and compact mobile screens.",
          ],
        },
      ],
    },
  },
  {
    id: "client-portfolio",
    slug: "client-portfolio",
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
    caseStudy: {
      headline:
        "Editorial typography and measured scroll motion for a personal showcase.",
      intro:
        "We crafted a bespoke portfolio website balancing expressive display typography, deliberate scroll choreography, and uncluttered case study storytelling built with Next.js and GSAP.",
      highlights: [
        {
          index: "01",
          title: "Editorial Grid",
          detail:
            "Established clear typographic scale and strict alignment rules across every section band.",
        },
        {
          index: "02",
          title: "Measured Motion",
          detail:
            "Choreographed scroll-linked reveals that pace the story without slowing navigation.",
        },
        {
          index: "03",
          title: "Case Study Focus",
          detail:
            "Structured project pages so the work itself remains the focal point from hero to archive.",
        },
      ],
      specs: {
        client: "Muzakkir Ansari",
        industry: "Personal Brand / Editorial Portfolio",
        services:
          "Art Direction / Editorial UI / Motion Engineering",
        stack: "Next.js / GSAP / Responsive CSS",
        channels: "Personal Portfolio Website",
        year: "2026",
      },
      heroImage: "/images/portfolio.png",
      sections: [
        {
          id: "editorial-grid",
          eyebrow: "01 / TYPOGRAPHY & GRID",
          title: "Expressive scale grounded by structure",
          paragraphs: [
            "Bold display headlines pair with disciplined body proportions and crisp structural margins, giving the portfolio a confident editorial rhythm without decorative filler.",
          ],
        },
        {
          id: "scroll-choreography",
          eyebrow: "02 / MOTION",
          title: "Smooth scroll and reveal choreography",
          paragraphs: [
            "Every reveal respects reading speed and viewport performance, using GPU-composited transforms so interactions stay responsive across desktop and mobile hardware.",
          ],
        },
        {
          id: "case-study-layout",
          eyebrow: "03 / STORYTELLING",
          title: "Uncluttered project presentation",
          paragraphs: [
            "Case study layouts lead directly with the brief, visual proof, and outcome, making it effortless for prospective clients and recruiters to scan the body of work.",
          ],
        },
      ],
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getOtherProjects(slug: string, count = 2): Project[] {
  const currentIdx = PROJECTS.findIndex((project) => project.slug === slug);
  if (currentIdx === -1) return PROJECTS.slice(0, count);
  const others: Project[] = [];
  for (let i = 1; i <= count && i < PROJECTS.length; i++) {
    others.push(PROJECTS[(currentIdx + i) % PROJECTS.length]);
  }
  return others;
}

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
