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

interface HeroMedia {
  src: string;
  kind: "image" | "video";
  poster?: string;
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

function getMediaKind(src: string): "image" | "video" {
  return /\.(webm|mp4)$/i.test(src) ? "video" : "image";
}

function resolveHeroMedia(
  slug: string,
  projectId: string,
  explicitHero?: string,
  fallbackImage?: string
): HeroMedia | null {
  const publicDir = path.join(process.cwd(), "public");
  const exists = (src: string) =>
    fs.existsSync(path.join(publicDir, src.replace(/^\/+/, "")));

  const baseSrc = explicitHero ?? fallbackImage;
  const stem = baseSrc
    ? baseSrc.replace(/\.(png|jpe?g|webp|webm|mp4)$/i, "")
    : null;
  const fileBase = stem ? path.posix.basename(stem) : null;
  const posterCandidate =
    explicitHero && !/\.(webm|mp4)$/i.test(explicitHero) && exists(explicitHero)
      ? explicitHero
      : fallbackImage &&
          !/\.(webm|mp4)$/i.test(fallbackImage) &&
          exists(fallbackImage)
        ? fallbackImage
        : undefined;

  const candidates: string[] = [];

  if (explicitHero && /\.(webp|webm|mp4)$/i.test(explicitHero)) {
    candidates.push(explicitHero);
  }

  candidates.push(
    `/videos/${slug}.mp4`,
    `/videos/${projectId}.mp4`,
    `/videos/${slug}.webm`,
    `/videos/${projectId}.webm`
  );

  if (fileBase) {
    candidates.push(`/videos/${fileBase}.mp4`, `/videos/${fileBase}.webm`);
  }

  candidates.push(
    `/images/projects/${slug}/hero.webp`,
    `/images/projects/${projectId}/hero.webp`
  );

  if (stem) {
    candidates.push(`${stem}.webp`);
  }

  candidates.push(
    `/images/projects/${slug}/hero.webm`,
    `/images/projects/${projectId}/hero.webm`,
    `/images/projects/${slug}/hero.mp4`,
    `/images/projects/${projectId}/hero.mp4`
  );

  if (stem) {
    candidates.push(`${stem}.webm`, `${stem}.mp4`);
  }

  if (explicitHero) candidates.push(explicitHero);
  if (fallbackImage) candidates.push(fallbackImage);

  for (const src of candidates) {
    if (exists(src)) {
      const kind = getMediaKind(src);
      return kind === "video" && posterCandidate
        ? { src, kind, poster: posterCandidate }
        : { src, kind };
    }
  }

  return null;
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const otherProjects = getOtherProjects(slug, 2);
  const heroMedia = resolveHeroMedia(
    project.slug,
    project.id,
    project.caseStudy.heroImage,
    project.image
  );

  const assetCandidates: (string | undefined)[] = [
    heroMedia?.src,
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
      heroMedia={heroMedia}
    />
  );
}
