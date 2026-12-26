"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { PROJECTS, type Project } from "@/data/projects";
import Navbar, { type NavSection } from "@/components/Navbar";
import EditorialStage, {
  SWEEP_START,
  hasSeenPreloaderStorage,
  isPreloaderInFlight,
  shouldRunInitialPreloader,
} from "@/components/EditorialStage";
import ManifestoTrack from "@/components/ManifestoTrack";
import Footer from "@/components/Footer";
import ProjectDetailSheet from "@/components/ProjectDetailSheet";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function HomeContent() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [preloaderState, setPreloaderState] = useState<{
    active: boolean;
    navReady: boolean;
  }>(() => {
    const run = shouldRunInitialPreloader();
    return { active: run, navReady: !run };
  });
  const [detailState, setDetailState] = useState<{
    project: Project | null;
    originRect: DOMRect | null;
  }>({ project: null, originRect: null });
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useIsomorphicLayoutEffect(() => {
    if (!isPreloaderInFlight() && hasSeenPreloaderStorage()) {
      setPreloaderState({ active: false, navReady: true });
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setPrefersReduced(mq.matches);
      if (mq.matches) {
        setPreloaderState({ active: false, navReady: true });
      }
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const locked =
      preloaderState.active || Boolean(detailState.project) || inquiryOpen;
    if (locked) {
      stop();
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
        start();
      };
    }
    start();
    return undefined;
  }, [preloaderState.active, detailState.project, inquiryOpen, stop, start]);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      if (section === "top") {
        scrollTo(0);
        return;
      }

      if (section === "work") {
        const story = document.getElementById("story");
        if (!story || prefersReduced) {
          scrollTo(0);
          return;
        }
        const span = Math.max(1, story.offsetHeight - window.innerHeight);
        scrollTo(story.offsetTop + span * SWEEP_START);
        return;
      }

      if (section === "manifesto") {
        scrollTo("#manifesto", 0);
        return;
      }

      if (section === "contact") {
        scrollTo("#contact", 0);
      }
    },
    [prefersReduced, scrollTo]
  );

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const sectionMap: Record<string, NavSection> = {
      "#manifesto": "manifesto",
      "#contact": "contact",
    };
    const target = sectionMap[hash];
    if (!target) return;

    const timer = window.setTimeout(() => {
      handleNavigate(target);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [handleNavigate]);

  const handleSelectProject = useCallback(
    (project: Project, originRect: DOMRect) => {
      setDetailState({ project, originRect });
    },
    []
  );

  const handleCloseDetail = useCallback(() => {
    setDetailState({ project: null, originRect: null });
  }, []);

  const handleNextProject = useCallback(() => {
    setDetailState((prev) => {
      if (!prev.project) return prev;
      const idx = PROJECTS.findIndex((p) => p.id === prev.project?.id);
      const next = PROJECTS[(idx + 1) % PROJECTS.length];
      return { project: next, originRect: prev.originRect };
    });
  }, []);

  const handleInquireFromDetail = useCallback(() => {
    setDetailState({ project: null, originRect: null });
    setInquiryOpen(true);
  }, []);

  return (
    <div id="top" className="min-h-screen w-full bg-[#FFFFFF]">
      <Navbar
        onNavigate={handleNavigate}
        onOpenInquiry={() => setInquiryOpen(true)}
        hiddenForPreloader={!preloaderState.navReady}
      />

      <main>
        <EditorialStage
          onSelectProject={handleSelectProject}
          onOpenInquiry={() => setInquiryOpen(true)}
          onExploreWork={() => handleNavigate("work")}
          onPreloaderStateChange={setPreloaderState}
          prefersReduced={prefersReduced}
        />
        <ManifestoTrack prefersReduced={prefersReduced} />
      </main>

      <Footer />

      <ProjectDetailSheet
        project={detailState.project}
        originRect={detailState.originRect}
        onClose={handleCloseDetail}
        onNext={handleNextProject}
        onInquire={handleInquireFromDetail}
        prefersReduced={prefersReduced}
      />

      <InquiryDrawer open={inquiryOpen} onClose={() => setInquiryOpen(false)} />

      <MagneticCursor />
    </div>
  );
}

export default function HomeExperience() {
  return (
    <SmoothScroll>
      <HomeContent />
    </SmoothScroll>
  );
}
