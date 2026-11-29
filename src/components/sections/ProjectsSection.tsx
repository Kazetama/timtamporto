"use client";

import React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/ProjectCard";
import { PROJECTS } from "@/constants/portfolio";
import type { Project } from "@/app/projects/types";

interface ProjectsSectionProps {
  projects?: Project[];
  totalCount?: number;
}

export function ProjectsSection({
  projects,
  totalCount,
}: ProjectsSectionProps) {
  const featured = projects ?? PROJECTS.slice(0, 3);
  const count = totalCount ?? PROJECTS.length;

  return (
    <section className="flex flex-col gap-2.5 w-full">
      {/* Section Header Bento Bar */}
      <Card
        size="sm"
        className="flex-row flex-wrap items-center justify-between gap-3 py-4 px-5 sm:px-6 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-border bg-muted/60 text-foreground">
            {"02 // WORKS"}
          </span>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-foreground">
            Featured Projects
          </h2>
        </div>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-8 px-4 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
        >
          <Link href="/projects">
            <span>{`View All (${count})`}</span>
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
          </Link>
        </Button>
      </Card>

      {/* 3-Column Bento Project Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2.5 w-full">
        {featured.map((project, idx) => (
          <ProjectCard
            key={project.slug}
            project={project}
            index={idx}
            imageHeightClass="h-40"
          />
        ))}
      </div>
    </section>
  );
}
