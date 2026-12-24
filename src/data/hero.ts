export interface HeroFrame {
  id: string;
  index: string;
  position: "center" | "left" | "right";
  title: string;
  subtitle: string;
  year: string;
  alt: string;
  image?: string;
}

export const HERO_FRAMES: HeroFrame[] = [
  {
    id: "huzayms-elixirs",
    index: "01",
    position: "center",
    title: "HUZAYM'S ELIXIRS",
    subtitle: "D2C Fragrance · Shopify OS 2.0",
    year: "2026",
    alt: "Huzaym's Elixirs D2C fragrance Shopify storefront showcase",
    // image: "/images/hero-huzayms-elixirs.jpg",
  },
  {
    id: "anitygravity",
    index: "02",
    position: "left",
    title: "Anitygravity",
    subtitle: "Minimalist Fine Art Gallery",
    year: "2025",
    alt: "Anitygravity minimalist fine art gallery interface",
    // image: "/images/hero-anitygravity.jpg",
  },
  {
    id: "airsystems-engineers",
    index: "03",
    position: "right",
    title: "Airsystems Engineers",
    subtitle: "Industrial B2B Web Architecture",
    year: "2025",
    alt: "Airsystems Engineers industrial B2B website",
    // image: "/images/hero-airsystems-engineers.jpg",
  },
];
