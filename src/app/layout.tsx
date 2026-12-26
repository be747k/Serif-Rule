import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { PageTransitionProvider } from "@/components/PageTransition";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SERIF & RULE / Brand Systems, UI/UX & Digital Storefronts",
  description:
    "Editorial brand systems, UI/UX, and bespoke digital storefronts crafted in Mumbai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("serif_rule_preloader_seen")==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-preloader-seen","1");}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-[#FFFFFF] font-sans text-[#1D1D1F] antialiased">
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-[0.02]"
        >
          <filter id="obsidian-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#obsidian-grain)" />
        </svg>
        <PageTransitionProvider>{children}</PageTransitionProvider>
      </body>
    </html>
  );
}
