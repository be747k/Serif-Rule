"use client";

import { useCallback, useEffect, useState } from "react";
import { PROJECTS, type Project } from "@/data/projects";
import Navbar, { type NavSection } from "@/components/Navbar";
import EditorialStage from "@/components/EditorialStage";
import ManifestoTrack from "@/components/ManifestoTrack";
import Footer from "@/components/Footer";
import ProjectDetailSheet from "@/components/ProjectDetailSheet";
import InquiryDrawer from "@/components/InquiryDrawer";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";

function HomeContent() {
  const { stop, start, scrollTo } = useSmoothScroll();
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [detailState, setDetailState] = useState<{
    project: Project | null;
    originRect: DOMRect | null;
  }>({ project: null, originRect: null });
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (detailState.project || inquiryOpen) {
      stop();
    } else {
      start();
    }
    return () => {
      start();
    };
  }, [detailState.project, inquiryOpen, stop, start]);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      if (section === "top") {
        scrollTo(0);
        return;
      }

      if (section === "manifesto") {
        scrollTo("#manifesto", 0);
        return;
      }

      if (section === "contact") {
        scrollTo("#contact", 0);
        return;
      }

      const story = document.getElementById("story");
      if (!story) return;

      if (prefersReduced) {
        scrollTo(0);
        return;
      }

      const span = Math.max(1, story.offsetHeight - window.innerHeight);
      if (section === "work") {
        scrollTo(story.offsetTop + span * 0.54);
      } else if (section === "practice") {
        scrollTo(story.offsetTop + span * 0.21);
      }
    },
    [prefersReduced, scrollTo]
  );

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const sectionMap: Record<string, NavSection> = {
      "#practice": "practice",
      "#manifesto": "manifesto",
      "#work": "work",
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
      />

      <main>
        <EditorialStage
          onSelectProject={handleSelectProject}
          onOpenInquiry={() => setInquiryOpen(true)}
          onExploreWork={() => handleNavigate("work")}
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
