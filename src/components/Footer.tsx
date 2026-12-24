"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { INQUIRY_FOCUS_OPTIONS, SITE_CONTACT } from "@/data/projects";

function MumbaiClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-IN", {
      timeZone: SITE_CONTACT.timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const tick = () => setTime(formatter.format(new Date()).toUpperCase());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#86868B]">
      {time ? `${SITE_CONTACT.location} / ${time} IST` : `${SITE_CONTACT.location} / IST`}
    </span>
  );
}

export default function Footer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [focus, setFocus] = useState<string[]>([INQUIRY_FOCUS_OPTIONS[0]]);
  const [brief, setBrief] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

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
      className="w-full overflow-x-clip border-t border-[#2C2C2E] bg-[#000000] text-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#86868B]">
                CONTACT
              </span>
              <h2 className="mt-4 font-serif text-[clamp(3.2rem,5.8vw,5rem)] font-normal leading-[0.95] tracking-[-0.025em] text-[#FFFFFF]">
                Let&apos;s talk.
              </h2>
              <p className="mt-4 max-w-[38ch] font-sans text-[15px] leading-[1.6] tracking-[-0.015em] text-[#86868B]">
                Tell us what you are building, your platform preference, and
                your target launch window.
              </p>

              <a
                href={`mailto:${SITE_CONTACT.email}`}
                data-cursor="link"
                className="mt-7 inline-flex items-center gap-2 font-serif text-[26px] tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:text-[#0071E3] sm:text-[30px]"
              >
                <span>{SITE_CONTACT.email}</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>

            <div className="mt-10 flex flex-col gap-3 border-t border-[#2C2C2E] pt-6">
              <MumbaiClock />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#FFFFFF]">
                  {SITE_CONTACT.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="link"
                      className="transition-colors duration-200 hover:text-[#0071E3]"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#86868B]">
                  {SITE_CONTACT.copyright}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 lg:pl-8">
            {submitted ? (
              <div className="border border-[#2C2C2E] bg-[#0B0B0C] p-7 sm:p-9">
                <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#34C759]">
                  <span className="inline-block h-[5px] w-[5px] bg-[#34C759]" aria-hidden="true" />
                  STATUS / CAPTURED
                </span>
                <h3 className="mt-4 font-serif text-[32px] font-normal text-[#FFFFFF]">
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
                  className="mt-7 inline-flex h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#FFFFFF] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="footer-name"
                      className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]"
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
                      className="mt-2.5 w-full rounded-none border-b border-[#2C2C2E] bg-transparent pb-3 font-sans text-[15px] text-[#FFFFFF] placeholder:text-[#6E6E73] transition-colors duration-200 focus:border-[#0071E3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="footer-email"
                      className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]"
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
                      className="mt-2.5 w-full rounded-none border-b border-[#2C2C2E] bg-transparent pb-3 font-sans text-[15px] text-[#FFFFFF] placeholder:text-[#6E6E73] transition-colors duration-200 focus:border-[#0071E3] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]">
                    Project Focus
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {INQUIRY_FOCUS_OPTIONS.map((option) => {
                      const active = focus.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          data-cursor="link"
                          onClick={() => toggleFocus(option)}
                          aria-pressed={active}
                          className={`cursor-pointer rounded-[1px] border px-3.5 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] transition-colors duration-200 ${
                            active
                              ? "border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]"
                              : "border-[#2C2C2E] bg-transparent text-[#86868B] hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
                    className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#86868B]"
                  >
                    Brief *
                  </label>
                  <textarea
                    id="footer-brief"
                    rows={3}
                    required
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="What are we building, and what timeline do you have in mind?"
                    className="mt-2.5 w-full resize-none rounded-none border-b border-[#2C2C2E] bg-transparent pb-3 font-sans text-[15px] leading-[1.55] text-[#FFFFFF] placeholder:text-[#6E6E73] transition-colors duration-200 focus:border-[#0071E3] focus:outline-none"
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

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    data-cursor="link"
                    className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#FFFFFF] px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#0071E3] hover:text-[#FFFFFF]"
                  >
                    <span>Send Inquiry</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#86868B]">
                    {SITE_CONTACT.responseNote}
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Giant Cropped Wordmark */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-t border-[#2C2C2E] pt-4 sm:pt-6"
      >
        <div className="flex w-full justify-center">
          <span className="block translate-y-[14%] select-none whitespace-nowrap text-center font-serif text-[clamp(3.2rem,16vw,19rem)] font-normal uppercase leading-[0.82] tracking-[-0.03em] text-[#FFFFFF]">
            SERIF <span className="italic text-[#86868B]">&amp;</span> RULE
          </span>
        </div>
      </div>
    </footer>
  );
}
