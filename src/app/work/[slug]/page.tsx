import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  PROJECTS,
  getOtherProjects,
  getProjectBySlug,
} from "@/data/projects";
import CaseStudyClient from "@/components/CaseStudyClient";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: `${project.title} | Case Study | SERIF & RULE`,
    description: project.caseStudy.intro,
  };
}

function collectAssetPaths(sources: (string | undefined)[]): Record<string, boolean> {
  const availability: Record<string, boolean> = {};
  const publicDir = path.join(process.cwd(), "public");

  for (const src of sources) {
    if (!src || src in availability) continue;
    const normalized = src.replace(/^\/+/, "");
    const diskPath = path.join(publicDir, normalized);
    availability[src] = fs.existsSync(diskPath);
  }

  return availability;
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const otherProjects = getOtherProjects(slug, 2);

  const assetCandidates: (string | undefined)[] = [
    project.caseStudy.heroImage,
    project.image,
    ...project.caseStudy.sections.flatMap(
      (section) => section.media?.images?.map((img) => img.src) ?? []
    ),
    ...otherProjects.map((other) => other.caseStudy.heroImage ?? other.image),
  ];

  const availableAssets = collectAssetPaths(assetCandidates);

  return (
    <CaseStudyClient
      project={project}
      otherProjects={otherProjects}
      availableAssets={availableAssets}
    />
  );
}
