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

export default function HomeExperience() {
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

  const handleNavigate = useCallback((section: NavSection) => {
    const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";

    if (section === "top") {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    if (section === "manifesto") {
      const el = document.getElementById("manifesto");
      if (el) window.scrollTo({ top: el.offsetTop, behavior });
      return;
    }

    if (section === "contact") {
      const el = document.getElementById("contact");
      if (el) window.scrollTo({ top: el.offsetTop, behavior });
      return;
    }

    const story = document.getElementById("story");
    if (!story) return;

    if (prefersReduced) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const span = Math.max(1, story.offsetHeight - window.innerHeight);
    if (section === "work") {
      window.scrollTo({ top: story.offsetTop + span * 0.48, behavior });
    } else if (section === "practice") {
      window.scrollTo({ top: story.offsetTop + span * 0.16, behavior });
    }
  }, [prefersReduced]);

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
