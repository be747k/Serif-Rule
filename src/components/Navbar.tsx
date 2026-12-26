"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { TransitionLink } from "@/components/PageTransition";

export type NavSection =
  | "top"
  | "work"
  | "process"
  | "manifesto"
  | "contact";

interface NavbarProps {
  onNavigate: (section: NavSection) => void;
  onOpenInquiry: () => void;
  hiddenForPreloader?: boolean;
}

const NAV_ITEMS: { label: string; target: NavSection }[] = [
  { label: "Work", target: "work" },
  { label: "Process", target: "process" },
  { label: "Manifesto", target: "manifesto" },
  { label: "Contact", target: "contact" },
];

const NAV_EASE = [0.22, 1, 0.36, 1] as const;
const SMOOTH_EASE = [0.32, 0.72, 0, 1] as const;

// Identical command topology (M L Q Z) for smooth SVG curve morphing.
const MENU_CURVE_BENT = "M100,0 L100,1000 Q35,500 100,0 Z";
const MENU_CURVE_FLAT = "M100,0 L100,1000 Q100,500 100,0 Z";

export default function Navbar({
  onNavigate,
  onOpenInquiry,
  hiddenForPreloader = false,
}: NavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isWork = pathname === "/work" || pathname.startsWith("/work/");
  const isProcess = pathname === "/process";
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const checkSurface = () => {
      const navH = window.innerWidth < 768 ? 64 : 72;

      const footer = document.getElementById("contact");
      if (footer && footer.getBoundingClientRect().top <= navH) {
        setDarkMode(true);
        return;
      }

      const darkSections =
        document.querySelectorAll<HTMLElement>('[data-theme="dark"]');
      for (const section of darkSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= navH && rect.bottom > navH) {
          setDarkMode(true);
          return;
        }
      }

      setDarkMode(false);
    };

    checkSurface();
    window.addEventListener("scroll", checkSurface, { passive: true });
    window.addEventListener("resize", checkSurface);
    window.addEventListener("serif-surface-sync", checkSurface);
    return () => {
      window.removeEventListener("scroll", checkSurface);
      window.removeEventListener("resize", checkSurface);
      window.removeEventListener("serif-surface-sync", checkSurface);
    };
  }, [pathname]);

  const handleNavClick = (target: NavSection) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[72px] border-b backdrop-blur-md transition-[background-color,border-color,color,opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] max-md:h-[64px] ${
          darkMode
            ? "border-[#2C2C2E] bg-[#000000]/85 text-[#FFFFFF]"
            : "border-[#D2D2D7] bg-[#FFFFFF]/[0.88] text-[#000000]"
        } ${
          hiddenForPreloader
            ? "pointer-events-none -translate-y-3 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-8 max-md:px-4">
          <div className="flex items-baseline gap-2.5">
            <TransitionLink
              href="/"
              data-cursor="link"
              onClick={(e) => {
                if (isHome) {
                  e.preventDefault();
                  handleNavClick("top");
                } else {
                  setMenuOpen(false);
                }
              }}
              className={`font-serif text-[22px] font-normal uppercase leading-none tracking-[0.06em] transition-opacity duration-200 hover:opacity-75 max-md:text-[19px] ${
                darkMode ? "text-[#FFFFFF]" : "text-[#000000]"
              }`}
            >
              SERIF{" "}
              <span
                className={`italic ${darkMode ? "text-[#86868B]" : "text-[#6E6E73]"}`}
              >
                &amp;
              </span>{" "}
              RULE
            </TransitionLink>
            <span className="hidden font-mono text-[9px] uppercase leading-none tracking-[0.14em] text-[#86868B] sm:inline">
              EST. 2026
            </span>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const baseClass = `relative inline-flex cursor-pointer items-center gap-1.5 font-sans text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100 ${
                darkMode
                  ? "text-[#86868B] hover:text-[#FFFFFF]"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`;

              if (item.target === "work" || item.target === "process") {
                const isActive = item.target === "work" ? isWork : isProcess;
                const href = item.target === "work" ? "/work" : "/process";
                return (
                  <TransitionLink
                    key={item.target}
                    href={href}
                    data-cursor="link"
                    aria-current={isActive ? "page" : undefined}
                    className={`${baseClass} ${
                      isActive
                        ? darkMode
                          ? "!text-[#FFFFFF]"
                          : "!text-[#1D1D1F]"
                        : ""
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="inline-block h-[5px] w-[5px] rounded-full bg-[#0071E3]"
                      />
                    )}
                    <span>{item.label}</span>
                  </TransitionLink>
                );
              }

              if (!isHome && item.target === "manifesto") {
                return (
                  <TransitionLink
                    key={item.target}
                    href={`/#${item.target}`}
                    data-cursor="link"
                    className={baseClass}
                  >
                    {item.label}
                  </TransitionLink>
                );
              }

              return (
                <button
                  key={item.target}
                  type="button"
                  data-cursor="link"
                  onClick={() => handleNavClick(item.target)}
                  className={baseClass}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-cursor="link"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-dropdown-nav"
              className={`inline-flex h-[36px] cursor-pointer items-center justify-center rounded-full border px-4 font-sans text-[12px] font-medium leading-none tracking-[-0.01em] transition-colors duration-200 md:hidden ${
                darkMode
                  ? "border-[#2C2C2E] bg-transparent text-[#FFFFFF] hover:border-[#FFFFFF]"
                  : "border-[#D2D2D7] bg-transparent text-[#1D1D1F] hover:border-[#000000]"
              }`}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>

            <button
              type="button"
              data-cursor="link"
              onClick={() => {
                setMenuOpen(false);
                onOpenInquiry();
              }}
              className={`inline-flex h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-5 font-sans text-[13.5px] font-medium leading-none tracking-[-0.01em] transition-colors duration-200 max-md:h-[36px] max-md:px-4 max-md:text-[12.5px] ${
                darkMode
                  ? "bg-[#FFFFFF] text-[#000000] hover:bg-[#0071E3] hover:text-[#FFFFFF]"
                  : "bg-[#000000] text-[#FFFFFF] hover:bg-[#0071E3]"
              }`}
            >
              Book a call
            </button>
          </div>
        </div>
      </header>

      {/* Bending curved mobile drawer menu */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <>
            <motion.div
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.48, ease: NAV_EASE }}
              className="fixed inset-0 z-[55] bg-[#000000]/35 backdrop-blur-[2px] md:hidden"
            />

            <motion.nav
              id="mobile-dropdown-nav"
              aria-label="Mobile navigation"
              data-lenis-prevent
              data-surface="dark"
              initial={{ x: "calc(100% + 64px)" }}
              animate={{ x: "0%" }}
              exit={{
                x: "calc(100% + 64px)",
                transition: {
                  duration: prefersReduced ? 0 : 0.62,
                  ease: SMOOTH_EASE,
                },
              }}
              transition={{
                duration: prefersReduced ? 0 : 0.72,
                ease: SMOOTH_EASE,
              }}
              className="fixed inset-y-0 right-0 z-[60] flex w-[88vw] max-w-[400px] flex-col justify-between bg-[#000000] text-[#FFFFFF] shadow-[-24px_0_64px_rgba(0,0,0,0.45)] will-change-transform md:hidden"
            >
              {/* Curved Bending Left Edge */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 1000"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -left-[63px] top-0 h-full w-[64px] fill-[#000000]"
              >
                <motion.path
                  initial={{
                    d: prefersReduced ? MENU_CURVE_FLAT : MENU_CURVE_BENT,
                  }}
                  animate={{ d: MENU_CURVE_FLAT }}
                  exit={{
                    d: prefersReduced ? MENU_CURVE_FLAT : MENU_CURVE_BENT,
                    transition: {
                      duration: prefersReduced ? 0 : 0.6,
                      ease: SMOOTH_EASE,
                    },
                  }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.82,
                    ease: SMOOTH_EASE,
                  }}
                />
              </svg>

              {/* Drawer Header */}
              <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#2C2C2E] px-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#86868B]">
                  MENU
                </span>
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-[36px] cursor-pointer items-center justify-center rounded-full border border-[#2C2C2E] bg-transparent px-4 font-sans text-[12px] font-medium leading-none tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF]"
                >
                  Close
                </button>
              </div>

              {/* Staggered Instrument Serif Links */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div className="divide-y divide-[#2C2C2E]">
                  {NAV_ITEMS.map((item, idx) => {
                    const rowClass =
                      "flex w-full cursor-pointer items-center justify-between py-5 text-left font-serif text-[34px] font-normal leading-none tracking-[-0.02em] text-[#FFFFFF] transition-colors duration-200 hover:text-[#0071E3]";

                    const isRouteActive =
                      (item.target === "work" && isWork) ||
                      (item.target === "process" && isProcess);

                    const inner = (
                      <>
                        <span className="inline-flex items-center gap-2.5">
                          {isRouteActive && (
                            <span
                              aria-hidden="true"
                              className="inline-block h-[5px] w-[5px] rounded-full bg-[#0071E3]"
                            />
                          )}
                          <span>{item.label}</span>
                        </span>
                        <span className="font-mono text-[10.5px] tracking-[0.12em] text-[#86868B]">
                          0{idx + 1}
                        </span>
                      </>
                    );

                    const linkContent =
                      item.target === "work" || item.target === "process" ? (
                        <TransitionLink
                          href={item.target === "work" ? "/work" : "/process"}
                          aria-current={isRouteActive ? "page" : undefined}
                          onClick={() => setMenuOpen(false)}
                          className={rowClass}
                        >
                          {inner}
                        </TransitionLink>
                      ) : !isHome && item.target === "manifesto" ? (
                        <TransitionLink
                          href={`/#${item.target}`}
                          onClick={() => setMenuOpen(false)}
                          className={rowClass}
                        >
                          {inner}
                        </TransitionLink>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleNavClick(item.target)}
                          className={rowClass}
                        >
                          {inner}
                        </button>
                      );

                    return (
                      <motion.div
                        key={item.target}
                        initial={
                          prefersReduced
                            ? { opacity: 1, x: 0 }
                            : { opacity: 0, x: 22 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        exit={
                          prefersReduced
                            ? { opacity: 1, x: 0 }
                            : { opacity: 0, x: 12 }
                        }
                        transition={{
                          delay: prefersReduced ? 0 : 0.1 + idx * 0.06,
                          duration: prefersReduced ? 0 : 0.56,
                          ease: NAV_EASE,
                        }}
                      >
                        {linkContent}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#2C2C2E] px-6 py-5">
                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenInquiry();
                  }}
                  className="inline-flex h-[42px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-[#FFFFFF] px-5 font-sans text-[13.5px] font-medium leading-none tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF]"
                >
                  Book a call
                </button>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#86868B]">
                  MUMBAI, IN
                </span>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
