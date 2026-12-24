"use client";

import { useEffect, useState } from "react";

export type NavSection = "top" | "work" | "practice" | "manifesto" | "contact";

interface NavbarProps {
  onNavigate: (section: NavSection) => void;
  onOpenInquiry: () => void;
}

const NAV_ITEMS: { label: string; target: NavSection }[] = [
  { label: "Work", target: "work" },
  { label: "Practice", target: "practice" },
  { label: "Manifesto", target: "manifesto" },
  { label: "Contact", target: "contact" },
];

export default function Navbar({ onNavigate, onOpenInquiry }: NavbarProps) {
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const checkSurface = () => {
      const y = window.scrollY;
      const footer = document.getElementById("contact");
      if (footer && footer.getBoundingClientRect().top <= 72) {
        setDarkMode(true);
        return;
      }

      const manifesto = document.getElementById("manifesto");
      if (manifesto && manifesto.getBoundingClientRect().top <= 72) {
        setDarkMode(false);
        return;
      }

      const story = document.getElementById("story");
      if (story) {
        const span = Math.max(1, story.offsetHeight - window.innerHeight);
        const p = (y - story.offsetTop) / span;
        const maxPortalCheck = window.innerWidth < 768 || p <= 0.96;
        if (p >= 0.83 && maxPortalCheck) {
          setDarkMode(true);
          return;
        }
      }

      setDarkMode(false);
    };

    checkSurface();
    window.addEventListener("scroll", checkSurface, { passive: true });
    window.addEventListener("resize", checkSurface);
    return () => {
      window.removeEventListener("scroll", checkSurface);
      window.removeEventListener("resize", checkSurface);
    };
  }, []);

  const handleNavClick = (target: NavSection) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[72px] border-b backdrop-blur-md transition-[background-color,border-color,color] duration-300 max-md:h-[64px] ${
        darkMode
          ? "border-[#2C2C2E] bg-[#000000]/85 text-[#FFFFFF]"
          : "border-[#D2D2D7] bg-[#FFFFFF]/[0.88] text-[#000000]"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-8 max-md:px-4">
        <div className="flex items-baseline gap-2.5">
          <a
            href="#top"
            data-cursor="link"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("top");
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
          </a>
          <span className="hidden font-mono text-[9px] uppercase leading-none tracking-[0.14em] text-[#86868B] sm:inline">
            EST. 2026
          </span>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              data-cursor="link"
              onClick={() => handleNavClick(item.target)}
              className={`cursor-pointer font-sans text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200 ${
                darkMode
                  ? "text-[#86868B] hover:text-[#FFFFFF]"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              {item.label}
            </button>
          ))}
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

      {/* Sharp hairline-divided mobile dropdown menu */}
      {menuOpen && (
        <nav
          id="mobile-dropdown-nav"
          aria-label="Mobile navigation"
          className={`border-b md:hidden ${
            darkMode
              ? "border-[#2C2C2E] bg-[#000000] text-[#FFFFFF]"
              : "border-[#D2D2D7] bg-[#FFFFFF] text-[#1D1D1F]"
          }`}
        >
          <div
            className={`divide-y border-t ${
              darkMode
                ? "divide-[#2C2C2E] border-[#2C2C2E]"
                : "divide-[#D2D2D7] border-[#D2D2D7]"
            }`}
          >
            {NAV_ITEMS.map((item, idx) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className={`flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left font-sans text-[15px] font-medium tracking-[-0.015em] transition-colors duration-150 ${
                  darkMode ? "hover:bg-[#1D1D1F]" : "hover:bg-[#F5F5F7]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-mono text-[10px] tracking-[0.12em] ${
                    darkMode ? "text-[#86868B]" : "text-[#86868B]"
                  }`}
                >
                  0{idx + 1}
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
