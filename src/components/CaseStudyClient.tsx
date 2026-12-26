"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type {
  CaseStudyMedia,
  CaseStudyMediaImage,
  Project,
} from "@/data/projects";
import Navbar, { type NavSection } from "@/components/Navbar";
import Footer from "@/components/Footer";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";
import { TransitionLink } from "@/components/PageTransition";
import SectionReveal from "@/components/SectionReveal";

interface CaseStudyHeroMedia {
  src: string;
  kind: "image" | "video";
  poster?: string;
}

interface CaseStudyClientProps {
  project: Project;
  otherProjects: Project[];
  availableAssets: Record<string, boolean>;
  heroMedia?: CaseStudyHeroMedia | null;
}

const FOCUS_LIGHT =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2";
const FOCUS_DARK =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2997FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#000000]";

function formatDisplayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
  }
}

function splitEyebrow(eyebrow: string): { prefix: string; rest: string } {
  const match = eyebrow.match(/^(\d{2})(\s*\/.*)$/);
  if (match) {
    return { prefix: match[1], rest: match[2] };
  }
  return { prefix: "", rest: eyebrow };
}

function EditorialCoverPlate({
  project,
  aspectClass = "aspect-[16/9]",
}: {
  project: Project;
  aspectClass?: string;
}) {
  return (
    <div
      className={`flex ${aspectClass} w-full flex-col justify-between p-4 sm:p-6`}
      style={{
        backgroundColor: project.isDark ? "#1D1D1F" : "#F5F5F7",
        color: project.isDark ? "#FFFFFF" : "#1D1D1F",
      }}
    >
      <div
        className="flex h-full w-full flex-col justify-between border p-4 sm:p-6"
        style={{
          borderColor: project.isDark ? "#3A3A3C" : "#D2D2D7",
        }}
      >
        <div className="flex items-center justify-between gap-2 font-mono text-[12px]">
          <span className="font-medium">{project.index}</span>
          <span
            className="font-sans"
            style={{ color: project.isDark ? "#86868B" : "#6E6E73" }}
          >
            {project.shortPlatform}
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          <span
            className="mb-3 block h-px w-8"
            style={{
              backgroundColor: project.isDark ? "#3A3A3C" : "#D2D2D7",
            }}
          />
          <span className="font-serif text-[clamp(2rem,4vw,3.6rem)] font-normal leading-[0.98] tracking-[-0.02em]">
            {project.title}
          </span>
          <span
            className="mt-3 block h-px w-8"
            style={{
              backgroundColor: project.isDark ? "#3A3A3C" : "#D2D2D7",
            }}
          />
        </div>

        <div
          className="flex items-center justify-between font-sans text-[12px]"
          style={{ color: project.isDark ? "#86868B" : "#6E6E73" }}
        >
          <span className="font-mono tabular-nums">{project.year}</span>
          <span>Case study</span>
        </div>
      </div>
    </div>
  );
}

function SmartAssetFrame({
  image,
  available,
  aspectClass,
  ratioLabel,
}: {
  image: CaseStudyMediaImage;
  available: boolean;
  aspectClass: string;
  ratioLabel: string;
}) {
  const [failed, setFailed] = useState(false);
  const canRender = available && !failed;

  if (!canRender) {
    return (
      <div
        className={`flex ${aspectClass} w-full flex-col justify-between rounded-[6px] border border-[#D2D2D7] bg-[#FFFFFF] p-4 sm:p-5`}
      >
        <div className="flex items-center justify-between gap-2 font-sans text-[12px] text-[#86868B]">
          <span>Asset placeholder</span>
          <span className="font-mono">{ratioLabel}</span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-3 py-6 text-center">
          <span className="mb-2.5 block h-px w-7 bg-[#D2D2D7]" />
          <p className="break-all font-mono text-[12px] text-[#1D1D1F]">
            Drop asset: {image.src}
          </p>
          <p className="mt-1.5 max-w-[34ch] text-[13px] leading-[1.5] text-[#6E6E73]">
            {image.alt}
          </p>
          <span className="mt-2.5 block h-px w-7 bg-[#D2D2D7]" />
        </div>

        <div className="flex items-center justify-between gap-2 font-sans text-[12px] text-[#86868B]">
          <span>Public folder</span>
          <span>Ready</span>
        </div>
      </div>
    );
  }

  const isVideo = /\.(webm|mp4)$/i.test(image.src);

  return (
    <div
      className={`${aspectClass} w-full overflow-hidden rounded-[8px] border border-[#D2D2D7] bg-[#FFFFFF]`}
    >
      {isVideo ? (
        <video
          src={image.src}
          autoPlay
          loop
          muted
          playsInline
          aria-label={image.alt}
          onError={() => setFailed(true)}
          className="block h-full w-full object-cover object-top"
        />
      ) : (
        <img
          src={image.src}
          alt={image.alt}
          draggable={false}
          onError={() => setFailed(true)}
          ref={(el) => {
            if (el && el.complete && el.naturalWidth === 0) {
              setFailed(true);
            }
          }}
          className="block h-full w-full object-cover object-top"
        />
      )}
    </div>
  );
}

function CaseStudyMediaBlock({
  media,
  availableAssets,
}: {
  media: CaseStudyMedia;
  availableAssets: Record<string, boolean>;
}) {
  if (media.type === "callout") {
    return (
      <div className="mt-8 rounded-[8px] border border-[#D2D2D7] bg-[#F5F5F7] p-6 sm:p-7">
        {media.calloutTag && (
          <span className="block font-sans text-[12px] font-medium text-[#6E6E73]">
            {media.calloutTag}
          </span>
        )}
        {media.calloutTitle && (
          <h3 className="mt-2 font-sans text-[19px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            {media.calloutTitle}
          </h3>
        )}
        {media.calloutBody && (
          <p className="mt-2 text-[14.5px] leading-[1.65] text-[#6E6E73]">
            {media.calloutBody}
          </p>
        )}
      </div>
    );
  }

  const images = media.images ?? [];
  if (images.length === 0) return null;

  return (
    <figure className="mt-8">
      {media.type === "mobile-pair" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {images.slice(0, 2).map((img) => (
            <SmartAssetFrame
              key={img.src}
              image={img}
              available={Boolean(availableAssets[img.src])}
              aspectClass="aspect-[9/16]"
              ratioLabel="9:16"
            />
          ))}
        </div>
      ) : (
        <SmartAssetFrame
          image={images[0]}
          available={Boolean(availableAssets[images[0].src])}
          aspectClass="aspect-[16/9]"
          ratioLabel="16:9"
        />
      )}
      {media.caption && (
        <figcaption className="mt-2.5 font-sans text-[12.5px] leading-[1.5] text-[#6E6E73]">
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
}

function CaseStudyContent({
  project,
  otherProjects,
  availableAssets,
  heroMedia,
}: CaseStudyClientProps) {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState(
    project.caseStudy.sections[0]?.id ?? ""
  );

  const deepDiveRef = useRef<HTMLElement | null>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    setActiveSectionId(project.caseStudy.sections[0]?.id ?? "");
  }, [project.slug, project.caseStudy.sections]);

  useEffect(() => {
    if (inquiryOpen) {
      stop();
    } else {
      start();
    }
    return () => {
      start();
    };
  }, [inquiryOpen, stop, start]);

  // Ref-driven 2px reading progress hairline (zero per-frame React state updates)
  useEffect(() => {
    const fillEl = progressFillRef.current;
    const sectionEl = deepDiveRef.current;
    if (!fillEl || !sectionEl) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let rafId = 0;
    let lastTime = 0;

    const getTargetProgress = () => {
      const sy = window.scrollY;
      const bottom = sectionEl.getBoundingClientRect().bottom + sy;
      const maxDist = Math.max(1, bottom - window.innerHeight);
      return Math.max(0, Math.min(1, sy / maxDist));
    };

    const tick = (now: number) => {
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const target = getTargetProgress();
      if (mq.matches) {
        current = target;
      } else {
        current += (target - current) * (1 - Math.exp(-14 * dt));
        if (Math.abs(target - current) < 0.0008) {
          current = target;
        }
      }

      fillEl.style.transform = `scaleX(${current.toFixed(4)})`;
      rafId = window.requestAnimationFrame(tick);
    };

    current = getTargetProgress();
    fillEl.style.transform = `scaleX(${current.toFixed(4)})`;
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [project.slug]);

  // Scroll-spy for sticky sidebar Contents index
  useEffect(() => {
    const sectionIds = project.caseStudy.sections.map((s) => s.id);
    if (sectionIds.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length === 0) return;
        visible.sort(
          (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
        );
        const topId = visible[0].target.id;
        if (topId) {
          setActiveSectionId(topId);
        }
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [project.slug, project.caseStudy.sections]);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      if (section === "top") {
        scrollTo(0);
        return;
      }
      if (section === "contact") {
        scrollTo("#contact", 0);
      }
    },
    [scrollTo]
  );

  const { caseStudy } = project;
  const heroCandidate = caseStudy.heroImage ?? project.image;
  const hasHeroImage = Boolean(
    heroCandidate && availableAssets[heroCandidate]
  );
  const liveUrl = caseStudy.liveUrl ?? project.liveUrl;

  const specRows: { label: string; value: string }[] = [
    { label: "Client", value: caseStudy.specs.client },
    { label: "Industry", value: caseStudy.specs.industry },
    { label: "Services", value: caseStudy.specs.services },
    { label: "Stack", value: caseStudy.specs.stack },
    { label: "Channels", value: caseStudy.specs.channels },
    { label: "Year", value: caseStudy.specs.year },
  ];

  return (
    <div id="top" className="min-h-screen w-full bg-[#FFFFFF] text-[#1D1D1F]">
      <Navbar
        onNavigate={handleNavigate}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      {/* Fixed 2px Reading Progress Hairline aligned to Navbar bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-[72px] z-[45] h-[2px] bg-transparent max-md:top-[64px]"
      >
        <span
          ref={progressFillRef}
          className="block h-full w-full origin-left bg-[#0071E3] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <main>
        {/* 1. Breadcrumb & Split Hero */}
        <section className="mx-auto max-w-[1200px] px-6 pb-12 pt-[116px] max-md:pt-[96px] sm:px-10">
          <SectionReveal>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-sans text-[13px] text-[#86868B]"
          >
            <TransitionLink
              href="/work"
              data-cursor="link"
              className={`rounded-[2px] text-[#6E6E73] transition-colors duration-200 hover:text-[#0071E3] ${FOCUS_LIGHT}`}
            >
              Work
            </TransitionLink>
            <span aria-hidden="true">/</span>
            <span className="text-[#1D1D1F]">{project.title}</span>
          </nav>

          <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span className="block font-sans text-[13px] text-[#6E6E73]">
                <span className="font-mono text-[#0071E3]">
                  {project.index}
                </span>
                <span aria-hidden="true" className="mx-2 text-[#D2D2D7]">
                  /
                </span>
                {project.workCategory}
              </span>

              <h1 className="mt-3 font-sans text-[clamp(2.1rem,4.4vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#1D1D1F]">
                {caseStudy.headline}
              </h1>

              <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.6] text-[#6E6E73]">
                {caseStudy.intro}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className={`inline-flex h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#1D1D1F] ${FOCUS_LIGHT}`}
                  >
                    <span>Visit live site</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.85} />
                  </a>
                )}

                <button
                  type="button"
                  data-cursor="link"
                  onClick={() => setInquiryOpen(true)}
                  className={
                    liveUrl
                      ? `inline-flex h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#1D1D1F] transition-colors duration-200 hover:border-[#1D1D1F] ${FOCUS_LIGHT}`
                      : `inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#1D1D1F] ${FOCUS_LIGHT}`
                  }
                >
                  <span>Start a similar build</span>
                </button>
              </div>
            </div>

            <aside className="rounded-[10px] border border-[#D2D2D7] bg-[#F5F5F7] p-6 sm:p-7 lg:col-span-5">
              <div className="divide-y divide-[#D2D2D7]">
                {caseStudy.highlights.map((item) => (
                  <div key={item.index} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline gap-3">
                      <span className="shrink-0 font-mono text-[12px] text-[#0071E3]">
                        {item.index}
                      </span>
                      <span className="font-sans text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-1.5 pl-7 text-[13.5px] leading-[1.55] text-[#6E6E73]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </aside>
          </div>
          </SectionReveal>
        </section>

        {/* 2. Full-Width 16:9 Showcase (zero frame padding; supports animated .webp / .webm / .mp4) */}
        <section className="mx-auto max-w-[1200px] px-6 pb-16 max-md:pb-12 sm:px-10">
          <SectionReveal>
            <div className="aspect-[16/9] w-full overflow-hidden rounded-[10px] border border-[#D2D2D7] bg-[#F5F5F7]">
              {heroMedia ? (
                heroMedia.kind === "video" ? (
                  <video
                    src={heroMedia.src}
                    poster={heroMedia.poster}
                    preload="auto"
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label={`${project.title} showcase`}
                    className="block h-full w-full object-cover object-top"
                  />
                ) : (
                  <img
                    src={heroMedia.src}
                    alt={`${project.title} showcase`}
                    draggable={false}
                    className="block h-full w-full object-cover object-top"
                  />
                )
              ) : hasHeroImage && heroCandidate ? (
                <img
                  src={heroCandidate}
                  alt={`${project.title} showcase`}
                  draggable={false}
                  className="block h-full w-full object-cover object-top"
                />
              ) : (
                <EditorialCoverPlate project={project} />
              )}
            </div>
          </SectionReveal>
        </section>

        {/* 3. 70/30 Scrollable Deep Dive with Sticky Spec Sidebar */}
        <section
          ref={deepDiveRef}
          className="mx-auto max-w-[1200px] border-t border-[#D2D2D7] px-6 py-14 max-md:py-10 sm:px-10"
        >
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-16 max-md:space-y-12 lg:col-span-8">
              {caseStudy.sections.map((section) => {
                const { prefix } = splitEyebrow(section.eyebrow);
                return (
                  <article
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-[104px]"
                  >
                    <SectionReveal>
                    {prefix && (
                      <span className="block font-mono text-[13px] font-medium text-[#0071E3]">
                        {prefix}
                      </span>
                    )}

                    <h2 className="mt-2 font-sans text-[clamp(1.5rem,2.5vw,2.15rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1D1D1F]">
                      {section.title}
                    </h2>

                    {section.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="mt-4 text-[15.5px] leading-[1.7] text-[#6E6E73]"
                      >
                        {paragraph}
                      </p>
                    ))}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-6 space-y-3.5 border-l border-[#D2D2D7] pl-5">
                        {section.bullets.map((bullet) => (
                          <li
                            key={bullet.label}
                            className="flex items-start gap-3 text-[14.5px] leading-[1.65] text-[#6E6E73]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[9px] h-[4px] w-[4px] shrink-0 bg-[#0071E3]"
                            />
                            <span>
                              <strong className="font-semibold text-[#1D1D1F]">
                                {bullet.label}:
                              </strong>{" "}
                              {bullet.detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.media && (
                      <CaseStudyMediaBlock
                        media={section.media}
                        availableAssets={availableAssets}
                      />
                    )}
                    </SectionReveal>
                  </article>
                );
              })}
            </div>

            <aside className="lg:sticky lg:top-[104px] lg:col-span-4">
              <SectionReveal delay={60}>
              <div className="rounded-[10px] border border-[#D2D2D7] bg-[#FFFFFF] p-6">
                <div className="divide-y divide-[#E5E5EA]">
                  {liveUrl && (
                    <div className="pb-3.5">
                      <span className="block font-sans text-[12px] font-medium text-[#86868B]">
                        Live URL
                      </span>
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="link"
                        className={`mt-1 inline-flex items-center gap-1.5 rounded-[2px] font-sans text-[14px] font-medium text-[#0071E3] underline-offset-4 transition-colors duration-200 hover:underline ${FOCUS_LIGHT}`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-[6px] w-[6px] shrink-0 rounded-full bg-[#0071E3]"
                        />
                        <span>{formatDisplayHost(liveUrl)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.85} />
                      </a>
                    </div>
                  )}

                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className={`py-3.5 ${!liveUrl ? "first:pt-0" : ""}`}
                    >
                      <span className="block font-sans text-[12px] font-medium text-[#86868B]">
                        {row.label}
                      </span>
                      <span className="mt-1 block font-sans text-[14px] leading-[1.5] text-[#1D1D1F]">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#E5E5EA] pt-4">
                  <span className="block font-sans text-[12px] font-medium text-[#86868B]">
                    Contents
                  </span>
                  <ul className="mt-2.5 space-y-1.5">
                    {caseStudy.sections.map((section, idx) => {
                      const isActive = activeSectionId === section.id;
                      return (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            data-cursor="link"
                            aria-current={isActive ? "location" : undefined}
                            onClick={(e) => {
                              e.preventDefault();
                              scrollTo(`#${section.id}`, -96);
                            }}
                            className={`flex items-baseline gap-2.5 border-l-2 py-1 pl-3 text-[13px] leading-[1.45] transition-colors duration-200 ${FOCUS_LIGHT} ${
                              isActive
                                ? "border-[#0071E3] font-medium text-[#0071E3]"
                                : "border-transparent text-[#6E6E73] hover:text-[#1D1D1F]"
                            }`}
                          >
                            <span
                              className={`shrink-0 font-mono text-[12px] ${
                                isActive ? "text-[#0071E3]" : "text-[#86868B]"
                              }`}
                            >
                              0{idx + 1}
                            </span>
                            <span>{section.title}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              </SectionReveal>
            </aside>
          </div>
        </section>

        {/* 4. Other Case Studies */}
        <section className="mx-auto max-w-[1200px] border-t border-[#D2D2D7] px-6 py-16 max-md:py-12 sm:px-10">
          <SectionReveal>
          <h2 className="mb-8 font-sans text-[clamp(1.6rem,2.8vw,2.25rem)] font-semibold tracking-[-0.03em] text-[#1D1D1F]">
            Other case studies
          </h2>
          </SectionReveal>

          <div className="space-y-6">
            {otherProjects.map((other, idx) => {
              const previewSrc = other.caseStudy.heroImage ?? other.image;
              const hasPreview = Boolean(
                previewSrc && availableAssets[previewSrc]
              );
              const reverseOnDesktop = idx % 2 === 1;

              return (
                <SectionReveal key={other.id} delay={idx * 70}>
                <div
                  className="group grid grid-cols-1 overflow-hidden rounded-[10px] border border-[#D2D2D7] bg-[#F5F5F7] transition-colors duration-200 hover:border-[#1D1D1F] md:grid-cols-12"
                >
                  <div
                    className={`flex flex-col justify-between p-6 sm:p-8 md:col-span-6 ${
                      reverseOnDesktop ? "md:order-2" : "md:order-1"
                    }`}
                  >
                    <div>
                      <span className="block font-sans text-[12.5px] text-[#6E6E73]">
                        {other.workCategory} &middot; {other.year}
                      </span>
                      <h3 className="mt-2.5 font-sans text-[clamp(1.4rem,2.4vw,1.95rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1D1D1F] transition-colors duration-200 group-hover:text-[#0071E3]">
                        {other.title}
                      </h3>
                      <p className="mt-3 max-w-[42ch] text-[14.5px] leading-[1.6] text-[#6E6E73]">
                        {other.synopsis}
                      </p>
                    </div>

                    <div className="mt-6">
                      <TransitionLink
                        href={`/work/${other.slug}`}
                        data-cursor="link"
                        className={`inline-flex h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-[#000000] px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#1D1D1F] ${FOCUS_LIGHT}`}
                      >
                        <span>Read case study</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          strokeWidth={2}
                        />
                      </TransitionLink>
                    </div>
                  </div>

                  <div
                    className={`border-t border-[#D2D2D7] md:col-span-6 md:border-t-0 ${
                      reverseOnDesktop
                        ? "md:order-1 md:border-r"
                        : "md:order-2 md:border-l"
                    }`}
                  >
                    <div className="aspect-[16/9] h-full w-full overflow-hidden bg-[#FFFFFF]">
                      {hasPreview && previewSrc ? (
                        <img
                          src={previewSrc}
                          alt={other.title}
                          draggable={false}
                          className="block h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        />
                      ) : (
                        <EditorialCoverPlate project={other} />
                      )}
                    </div>
                  </div>
                </div>
                </SectionReveal>
              );
            })}
          </div>
        </section>

        {/* 5. Full-Bleed Dark Conversion Band */}
        <section
          data-theme="dark"
          data-surface="dark"
          className="w-full bg-[#000000] px-6 py-20 text-center text-[#FFFFFF] max-md:py-14"
        >
          <SectionReveal>
          <span className="inline-flex items-center gap-2 font-sans text-[12px] font-medium text-[#A1A1A6]">
            <span
              aria-hidden="true"
              className="h-[6px] w-[6px] rounded-full bg-[#2997FF]"
            />
            <span>Start a project</span>
          </span>

          <h2 className="mt-3 font-sans text-[clamp(1.9rem,3.8vw,3.2rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#FFFFFF]">
            Build your next storefront
            <br />
            <span className="font-serif font-normal italic">
              with SERIF &amp; RULE.
            </span>
          </h2>

          <div className="mt-7 flex flex-col items-center gap-4">
            <button
              type="button"
              data-cursor="link"
              onClick={() => setInquiryOpen(true)}
              className={`inline-flex h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FFFFFF] px-6 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#000000] transition-colors duration-200 hover:bg-[#F5F5F7] ${FOCUS_DARK}`}
            >
              <span>Book a call</span>
              <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </button>

            <TransitionLink
              href="/work"
              data-cursor="link"
              className={`inline-flex items-center gap-1.5 rounded-[2px] font-sans text-[14px] font-medium text-[#2997FF] underline-offset-4 transition-colors duration-200 hover:underline ${FOCUS_DARK}`}
            >
              <span>Or view all 6 builds</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.85} />
            </TransitionLink>
          </div>
          </SectionReveal>
        </section>
      </main>

      {/* 6. Existing Footer */}
      <Footer />

      <InquiryDrawer open={inquiryOpen} onClose={() => setInquiryOpen(false)} />

      <MagneticCursor />
    </div>
  );
}

export default function CaseStudyClient(props: CaseStudyClientProps) {
  return (
    <SmoothScroll>
      <CaseStudyContent {...props} />
    </SmoothScroll>
  );
}
