"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/data/site";

const HEADER_EASE = [0.22, 1, 0.36, 1] as const;

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const headerTransition = (delay: number) =>
    prefersReduced
      ? { duration: 0, delay: 0 }
      : { duration: 0.55, delay, ease: HEADER_EASE };

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[68px] border-b border-[#D8D4CC] bg-[#F7F5F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left: Wordmark */}
        <div className="overflow-hidden py-1">
          <motion.div
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={headerTransition(0.35)}
          >
            <a
              href="#"
              onClick={() => setMobileOpen(false)}
              className="font-serif text-[20px] uppercase leading-none tracking-[-0.02em] text-[#111111] transition-opacity duration-200 hover:opacity-70 sm:text-[22px]"
            >
              {SITE_CONFIG.wordmark}
            </a>
          </motion.div>
        </div>

        {/* Center: Navigation Links (Desktop) */}
        <div className="hidden overflow-hidden py-1 md:block">
          <motion.nav
            aria-label="Primary navigation"
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={headerTransition(0.42)}
            className="flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-sans text-[13.5px] font-normal text-[#5C5A55] transition-colors duration-200 hover:text-[#111111]"
              >
                {link.label}
              </a>
            ))}
          </motion.nav>
        </div>

        {/* Right: CTA + Mobile Toggle */}
        <div className="overflow-hidden py-1">
          <motion.div
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={headerTransition(0.48)}
            className="flex items-center gap-2.5"
          >
            <a
              href={SITE_CONFIG.cta.href}
              className="inline-flex items-center justify-center rounded-[1px] border border-[#0D0D0D] bg-[#0D0D0D] px-4 py-2 font-sans text-[12.5px] font-medium leading-none tracking-[0.01em] text-[#F7F5F0] transition-colors duration-200 hover:bg-[#F7F5F0] hover:text-[#0D0D0D] sm:px-5 sm:text-[13px]"
            >
              {SITE_CONFIG.cta.label}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-[1px] border border-[#D8D4CC] bg-[#F7F5F0] text-[#111111] transition-colors duration-200 hover:bg-[#EFECE6] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Mobile Hairline Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: HEADER_EASE }}
            className="overflow-hidden border-b border-[#D8D4CC] bg-[#F7F5F0] md:hidden"
          >
            <div className="divide-y divide-[#D8D4CC] border-t border-[#D8D4CC]">
              {NAV_LINKS.map((link, index) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-5 py-4 font-sans text-[15px] text-[#111111] transition-colors duration-150 hover:bg-[#EFECE6]"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-[11px] tracking-[0.08em] text-[#5C5A55]">
                    0{index + 1}
                  </span>
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
