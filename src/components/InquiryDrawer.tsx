"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { INQUIRY_FOCUS_OPTIONS, SITE_CONTACT } from "@/data/projects";

const DRAWER_EASE = [0.22, 1, 0.36, 1] as const;

interface InquiryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function InquiryDrawer({ open, onClose }: InquiryDrawerProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [focus, setFocus] = useState<string[]>([INQUIRY_FOCUS_OPTIONS[0]]);
  const [brief, setBrief] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const toggleFocus = (option: string) => {
    setFocus((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !brief.trim()) {
      setError("Please fill in your name, email, and brief.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setFocus([INQUIRY_FOCUS_OPTIONS[0]]);
    setBrief("");
    setError("");
    setSubmitted(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-drawer-title"
        >
          <motion.div
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: DRAWER_EASE }}
            className="fixed inset-0 bg-[#000000]/45"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: DRAWER_EASE }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-[#D2D2D7] bg-[#FFFFFF] px-6 py-8 text-[#1D1D1F] sm:px-9"
          >
        <div className="flex items-center justify-between border-b border-[#D2D2D7] pb-5">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
            BOOK A CALL
          </span>
          <button
            type="button"
            data-cursor="link"
            onClick={onClose}
            aria-label="Close inquiry drawer"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[1px] border border-[#D2D2D7] text-[#1D1D1F] transition-colors duration-200 hover:border-[#000000] hover:bg-[#F5F5F7]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-8 flex-1">
          <h2
            id="inquiry-drawer-title"
            className="font-serif text-[42px] font-normal leading-[0.98] tracking-[-0.02em] text-[#1D1D1F]"
          >
            Let&apos;s talk.
          </h2>
          <p className="mt-3 font-sans text-[14.5px] leading-[1.55] tracking-[-0.015em] text-[#6E6E73]">
            Share your project outline and target launch window.{" "}
            <a
              href={`mailto:${SITE_CONTACT.email}`}
              data-cursor="link"
              className="text-[#1D1D1F] underline underline-offset-4 hover:text-[#0071E3]"
            >
              {SITE_CONTACT.email}
            </a>
          </p>

          {submitted ? (
            <div className="mt-8 border border-[#D2D2D7] bg-[#F5F5F7] p-6">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#34C759]">
                <span className="inline-block h-[5px] w-[5px] bg-[#34C759]" aria-hidden="true" />
                STATUS / CAPTURED
              </span>
              <p className="mt-3 font-serif text-[26px] text-[#1D1D1F]">
                Thank you, {name.trim()}.
              </p>
              <p className="mt-2 font-sans text-[14px] leading-[1.55] text-[#6E6E73]">
                Inquiry captured locally. Wire this form to Resend, Formspree, or
                /api/contact before launch.
              </p>
              <button
                type="button"
                data-cursor="link"
                onClick={handleReset}
                className="mt-6 h-[42px] cursor-pointer rounded-full bg-[#000000] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
              >
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="drawer-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]"
                >
                  Name *
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-2 w-full rounded-none border-b border-[#D2D2D7] bg-transparent pb-2.5 font-sans text-[14.5px] text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0071E3] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="drawer-email"
                  className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]"
                >
                  Email *
                </label>
                <input
                  id="drawer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-2 w-full rounded-none border-b border-[#D2D2D7] bg-transparent pb-2.5 font-sans text-[14.5px] text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0071E3] focus:outline-none"
                />
              </div>

              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]">
                  Focus
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {INQUIRY_FOCUS_OPTIONS.map((option) => {
                    const active = focus.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        data-cursor="link"
                        onClick={() => toggleFocus(option)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-[1px] border px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] transition-colors duration-200 ${
                          active
                            ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                            : "border-[#D2D2D7] bg-[#FFFFFF] text-[#6E6E73] hover:border-[#000000] hover:text-[#1D1D1F]"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="drawer-brief"
                  className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]"
                >
                  Brief *
                </label>
                <textarea
                  id="drawer-brief"
                  rows={4}
                  required
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Outline your scope, platform, and target timeline."
                  className="mt-2 w-full resize-none rounded-none border-b border-[#D2D2D7] bg-transparent pb-2.5 font-sans text-[14.5px] leading-[1.55] text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0071E3] focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="border-l-2 border-[#FF3B30] pl-3 font-mono text-[11px] text-[#FF3B30]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                data-cursor="link"
                className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#000000] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0071E3]"
              >
                <span>Send Inquiry</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </form>
          )}
        </div>

        <div className="mt-8 border-t border-[#D2D2D7] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[#86868B]">
          {SITE_CONTACT.responseNote}
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
