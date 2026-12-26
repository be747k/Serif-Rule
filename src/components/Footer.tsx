"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { INQUIRY_FOCUS_OPTIONS, SITE_CONTACT } from "@/data/projects";
import FooterTrailStage from "@/components/FooterTrailStage";
import SectionReveal from "@/components/SectionReveal";

const SOCIAL_LABELS: Record<string, string> = {
  IG: "Instagram",
  LI: "LinkedIn",
  GH: "GitHub",
};

export default function Footer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [focus, setFocus] = useState<string[]>([INQUIRY_FOCUS_OPTIONS[0]]);
  const [brief, setBrief] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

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
      setError("Please fill in your name, email, and project brief.");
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
    <footer
      id="contact"
      data-surface="dark"
      data-theme="dark"
      className="w-full overflow-x-clip border-t border-[#2C2C2E] bg-[#000000] text-[#FFFFFF]"
    >
      <SectionReveal>
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 lg:gap-12 ${
            mobileFormOpen ? "gap-8" : "gap-0"
          }`}
        >
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <h2 className="font-serif text-[clamp(2.4rem,10vw,3.1rem)] font-normal leading-[0.95] tracking-[-0.025em] text-[#FFFFFF] sm:text-[clamp(3.2rem,5.8vw,5rem)]">
                Let&apos;s talk.
              </h2>
              <p className="mt-3 max-w-[38ch] font-sans text-[14.5px] leading-[1.55] tracking-[-0.015em] text-[#86868B] sm:mt-4 sm:text-[15px] sm:leading-[1.6]">
                Tell us what you are building, your platform preference, and
                your target launch window.
              </p>

              <a
                href={`mailto:${SITE_CONTACT.email}`}
                data-cursor="link"
                className="mt-4 inline-flex items-center gap-2 font-serif text-[22px] tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:text-[#0071E3] sm:mt-7 sm:text-[30px]"
              >
                <span>{SITE_CONTACT.email}</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>

              <div className="mt-5 md:hidden">
                <button
                  type="button"
                  data-cursor="link"
                  aria-expanded={mobileFormOpen}
                  aria-controls="footer-inquiry-panel"
                  onClick={() => setMobileFormOpen((open) => !open)}
                  className="inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#FFFFFF] px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF]"
                >
                  <span>{mobileFormOpen ? "Close brief" : "Write a brief"}</span>
                  <Plus
                    className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      mobileFormOpen ? "rotate-45" : ""
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#2C2C2E] pt-4 text-[13px] text-[#A1A1A6] sm:mt-10 sm:flex-col sm:items-start sm:justify-start sm:gap-2 sm:pt-6">
              <span>Mumbai, India</span>
              <div className="flex flex-wrap items-center gap-2">
                {SITE_CONTACT.socials.map((s, idx) => (
                  <span key={s.label} className="inline-flex items-center gap-2">
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="link"
                      className="text-[#A1A1A6] transition-colors duration-200 hover:text-[#FFFFFF]"
                    >
                      {SOCIAL_LABELS[s.label] ?? s.label}
                    </a>
                    {idx < SITE_CONTACT.socials.length - 1 && (
                      <span aria-hidden="true" className="text-[#6E6E73]">
                        &middot;
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 lg:pl-8">
            <div
              id="footer-inquiry-panel"
              className={`grid transition-[grid-template-rows,opacity,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileFormOpen
                  ? "visible grid-rows-[1fr] opacity-100"
                  : "invisible grid-rows-[0fr] opacity-0 md:visible md:grid-rows-[1fr] md:opacity-100"
              }`}
            >
              <div className={`overflow-hidden ${mobileFormOpen ? "pt-1 md:pt-0" : ""}`}>
            {submitted ? (
              <div className="border border-[#2C2C2E] bg-[#0B0B0C] p-6 sm:p-9">
                <span className="inline-flex items-center gap-2 font-sans text-[12px] font-medium text-[#34C759]">
                  <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#34C759]" aria-hidden="true" />
                  Inquiry received
                </span>
                <h3 className="mt-4 font-serif text-[28px] font-normal text-[#FFFFFF] sm:text-[32px]">
                  Thank you, {name.trim()}.
                </h3>
                <p className="mt-3 max-w-[48ch] font-sans text-[14.5px] leading-[1.6] text-[#86868B]">
                  Inquiry captured locally. Wire this form to Resend, Formspree,
                  or /api/contact before launch.
                </p>
                <button
                  type="button"
                  data-cursor="link"
                  onClick={handleReset}
                  className="mt-6 inline-flex h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#FFFFFF] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF] sm:mt-7"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6 sm:space-y-8">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
                  <div>
                    <label
                      htmlFor="footer-name"
                      className="block font-sans text-[12px] font-medium text-[#A1A1A6]"
                    >
                      Name *
                    </label>
                    <input
                      id="footer-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full rounded-none border-b border-[#2C2C2E] bg-transparent pb-2.5 font-sans text-[14px] text-[#FFFFFF] placeholder:text-[#6E6E73] transition-colors duration-200 focus:border-[#0071E3] focus:outline-none sm:mt-2.5 sm:pb-3"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="footer-email"
                      className="block font-sans text-[12px] font-medium text-[#A1A1A6]"
                    >
                      Email *
                    </label>
                    <input
                      id="footer-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-2 w-full rounded-none border-b border-[#2C2C2E] bg-transparent pb-2.5 font-sans text-[14px] text-[#FFFFFF] placeholder:text-[#6E6E73] transition-colors duration-200 focus:border-[#0071E3] focus:outline-none sm:mt-2.5 sm:pb-3"
                    />
                  </div>
                </div>

                <div>
                  <span className="block font-sans text-[12px] font-medium text-[#A1A1A6]">
                    Project type
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2 sm:mt-3">
                    {INQUIRY_FOCUS_OPTIONS.map((option) => {
                      const active = focus.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          data-cursor="link"
                          onClick={() => toggleFocus(option)}
                          aria-pressed={active}
                          className={`cursor-pointer rounded-[1px] border px-3 py-1.5 font-sans text-[12.5px] font-medium transition-colors duration-200 sm:px-3.5 sm:py-2 ${
                            active
                              ? "border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]"
                              : "border-[#2C2C2E] bg-transparent text-[#A1A1A6] hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
                    htmlFor="footer-brief"
                    className="block font-sans text-[12px] font-medium text-[#A1A1A6]"
                  >
                    Brief *
                  </label>
                  <textarea
                    id="footer-brief"
                    rows={2}
                    required
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="What are we building, and what timeline do you have in mind?"
                    className="mt-2 min-h-[56px] w-full resize-none rounded-none border-b border-[#2C2C2E] bg-transparent pb-2 font-sans text-[14px] leading-[1.55] text-[#FFFFFF] placeholder:text-[#6E6E73] transition-colors duration-200 focus:border-[#0071E3] focus:outline-none sm:mt-2.5 sm:min-h-[82px] sm:pb-3"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="border-l-2 border-[#FF3B30] pl-3 font-sans text-[12.5px] text-[#FF3B30]"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    data-cursor="link"
                    className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#FFFFFF] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF] sm:h-[46px]"
                  >
                    <span>Send Inquiry</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <span className="font-sans text-[12px] text-[#86868B]">
                    {SITE_CONTACT.responseNote}
                  </span>
                </div>
              </form>
            )}
              </div>
            </div>
          </div>
        </div>
      </div>
      </SectionReveal>

      {/* Interactive Cursor-Trail Wordmark Stage */}
      <SectionReveal delay={60}>
        <FooterTrailStage />
      </SectionReveal>
    </footer>
  );
}
