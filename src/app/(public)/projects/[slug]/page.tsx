import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProjectGallery } from "@/components/ProjectGallery";
import { PROJECT_CATEGORIES } from "@/types/project";
import { getAllProjects, getProjectBySlug } from "@/lib/projects-db";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  const categoryLabel = PROJECT_CATEGORIES[project.category].label;
  const coverImage = project.imageUrl || "/images/profile.webp";

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: `${project.title} — ${categoryLabel}`,
      description: project.description,
      type: "article",
      images: [
        {
          url: coverImage,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — ${categoryLabel}`,
      description: project.description,
      images: [coverImage],
    },
  };
}

export default async function ProjectDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getProjectBySlug(slug),
    getAllProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const projectIndex = Math.max(
    0,
    allProjects.findIndex((p) => p.slug === slug)
  );
  const nextProject =
    allProjects.length > 1
      ? allProjects[(projectIndex + 1) % allProjects.length]
      : null;
  const caseNumber = String(projectIndex + 1).padStart(2, "0");
  const categoryMeta = PROJECT_CATEGORIES[project.category];

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0">
      <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* TOP NAVIGATION & CASE STUDY BAR */}
        <Card
          size="sm"
          className="flex-row flex-wrap items-center justify-between gap-3 py-3 px-4 sm:px-5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
        >
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 px-3.5 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
          >
            <Link href="/projects">
              <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3.5" />
              <span>Back to Projects</span>
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {`CASE STUDY // ${caseNumber}`}
            </span>
            <Badge
              variant="outline"
              className={cn(
                "h-5 px-2.5 rounded-full font-mono text-[9px] font-bold uppercase tracking-wider",
                categoryMeta.badgeClass
              )}
            >
              <span className={`size-1.5 rounded-full ${categoryMeta.dotClass}`} />
              {categoryMeta.label}
            </Badge>
            <Badge
              variant="outline"
              className="h-5 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[9px] uppercase tracking-wider text-foreground"
            >
              <span
                className={`size-1.5 rounded-full ${
                  project.status === "completed"
                    ? "bg-emerald-500"
                    : project.status === "in-progress"
                    ? "bg-amber-400"
                    : "bg-zinc-400"
                }`}
              />
              {project.status === "in-progress" ? "In Progress" : project.status}
            </Badge>
          </div>
        </Card>

        {/* HERO DOSSIER CLUSTER (7 + 5 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          {/* Left Hero Title & Actions Tile */}
          <Card className="lg:col-span-7 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {`ROLE // ${project.role}`}
                </span>
                {project.context && (
                  <>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      ·
                    </span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground/80">
                      {project.context}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-foreground leading-[1.02]">
                {project.title}
              </h1>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
                {project.description}
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-2">
              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground/85 bg-muted/60 px-2.5 py-1 rounded-full border border-border/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {project.liveUrl && project.liveUrl !== "#" && (
                  <Button
                    asChild
                    className="h-10 px-6 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all"
                  >
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Live Preview</span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-4"
                      />
                    </a>
                  </Button>
                )}

                {project.githubUrl && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-10 px-5 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-bold text-xs tracking-tight transition-colors"
                  >
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Source Code</span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-3.5"
                      />
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Right Showcase Image Gallery Bento Tile */}
          <ProjectGallery
            title={project.title}
            slug={project.slug}
            caseNumber={caseNumber}
            images={
              project.images && project.images.length > 0
                ? project.images
                : [project.imageUrl]
            }
          />
        </div>

        {/* MAIN CONTENT & STICKY SIDEBAR DOSSIER (8 + 4 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full items-start">
          {/* Left Column: Overview, Features, Challenges & Solutions (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-2.5">
            {/* 01 // Overview */}
            <Card className="p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  01 // OVERVIEW
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  SUMMARY
                </span>
              </div>
              <h2 className="text-xl font-black tracking-tight text-foreground">
                Project Overview
              </h2>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {project.longDescription}
              </p>
            </Card>

            {/* 02 // Key Features */}
            {project.features && project.features.length > 0 && (
              <Card className="p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
                <div className="flex items-center justify-between border-b border-border/70 pb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    02 // CAPABILITIES
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {`${String(project.features.length).padStart(2, "0")} FEATURES`}
                  </span>
                </div>
                <h2 className="text-xl font-black tracking-tight text-foreground">
                  Key Features
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {project.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-4 rounded-2xl border border-border/80 bg-muted/30"
                    >
                      <span className="size-6 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 mt-0.5">
                        <HugeiconsIcon icon={Tick02Icon} className="size-3.5" />
                      </span>
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                          {`FEAT // 0${idx + 1}`}
                        </span>
                        <span className="text-xs sm:text-[13px] text-foreground leading-relaxed font-medium">
                          {feature}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* 03 // Challenges & Solutions */}
            {(project.challenges || project.solutions) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {project.challenges && (
                  <Card className="p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-3">
                    <div className="flex items-center justify-between border-b border-border/70 pb-3">
                      <Badge
                        variant="outline"
                        className="h-5 px-2.5 rounded-full border-amber-500/40 bg-amber-500/10 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400"
                      >
                        CHALLENGE
                      </Badge>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        01
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {project.challenges}
                    </p>
                  </Card>
                )}

                {project.solutions && (
                  <Card className="p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-3">
                    <div className="flex items-center justify-between border-b border-border/70 pb-3">
                      <Badge
                        variant="outline"
                        className="h-5 px-2.5 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400"
                      >
                        SOLUTION
                      </Badge>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        02
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {project.solutions}
                    </p>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Specs + Next Case Study Wireframe Card (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-2.5 lg:sticky lg:top-2.5">
            <Card className="p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  SPEC // DETAILS
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {caseNumber}
                </span>
              </div>

              <div className="flex flex-col gap-3.5 text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Category
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {categoryMeta.label}
                  </span>
                </div>

                {project.context && (
                  <>
                    <Separator className="bg-border/60" />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        Context
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        {project.context}
                      </span>
                    </div>
                  </>
                )}

                <Separator className="bg-border/60" />

                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Role
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {project.role}
                  </span>
                </div>

                <Separator className="bg-border/60" />

                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Status
                  </span>
                  <span className="text-sm font-bold text-foreground capitalize">
                    {project.status === "in-progress"
                      ? "In Progress"
                      : project.status}
                  </span>
                </div>

                <Separator className="bg-border/60" />

                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Stack
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground bg-muted/60 px-2.5 py-0.5 rounded-full border border-border/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Next Case Study Wireframe Card */}
            {nextProject && nextProject.slug !== project.slug && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group block focus:outline-none"
              >
                <Card className="relative overflow-hidden p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4 transition-colors hover:border-foreground/50">
                  <svg
                    viewBox="0 0 220 150"
                    className="pointer-events-none absolute -right-4 -bottom-4 w-48 h-32 text-foreground/15 dark:text-foreground/10 transition-transform duration-500 group-hover:scale-105"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="170" cy="125" r="32" stroke="currentColor" strokeWidth="1" />
                    <circle cx="170" cy="125" r="60" stroke="currentColor" strokeWidth="1" />
                    <circle cx="170" cy="125" r="90" stroke="currentColor" strokeWidth="1" />
                    <line x1="170" y1="125" x2="20" y2="20" stroke="currentColor" strokeWidth="1" />
                    <line x1="170" y1="125" x2="70" y2="0" stroke="currentColor" strokeWidth="1" />
                  </svg>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      NEXT // CASE STUDY
                    </span>
                    <span className="size-8 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-4"
                      />
                    </span>
                  </div>

                  <div className="relative z-10 flex flex-col gap-1">
                    <h3 className="text-lg font-black tracking-tight text-foreground">
                      {nextProject.title}
                    </h3>
                    <span className="font-mono text-[11px] text-muted-foreground line-clamp-1">
                      {nextProject.role}
                    </span>
                  </div>
                </Card>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
