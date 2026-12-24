"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProjectCard } from "@/components/ProjectCard";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_ORDER,
  type Project,
  type ProjectCategory,
} from "@/types/project";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | ProjectCategory;

export function ProjectsCatalog({ projects }: { projects: Project[] }) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      work: 0,
      academic: 0,
      personal: 0,
    };
    for (const p of projects) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        categoryFilter === "all" || project.category === categoryFilter;
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchesCategory;

      const matchesQuery =
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        (project.context || "").toLowerCase().includes(query) ||
        PROJECT_CATEGORIES[project.category].label
          .toLowerCase()
          .includes(query) ||
        project.tags.some((tag) => tag.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  }, [projects, categoryFilter, searchQuery]);

  const filterTabs: {
    id: CategoryFilter;
    label: string;
    count: number;
    dotClass?: string;
  }[] = [
    { id: "all", label: "All", count: projects.length },
    ...PROJECT_CATEGORY_ORDER.map((catId) => ({
      id: catId,
      label: PROJECT_CATEGORIES[catId].label,
      count: categoryCounts[catId],
      dotClass: PROJECT_CATEGORIES[catId].dotClass,
    })),
  ];

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0">
      <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* TOP BENTO HEADER CLUSTER (8 + 4 Split matching Home Hero) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          {/* Left Header & Filter Bento Card (8 cols) */}
          <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge
                variant="outline"
                className="h-6 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-semibold uppercase tracking-widest text-foreground"
              >
                <span className="size-1.5 rounded-full bg-foreground" />
                {"PORTFOLIO // ARCHIVE"}
              </Badge>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {`${String(projects.length).padStart(2, "0")} INDEXED WORKS`}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-black tracking-tighter text-foreground leading-[0.98]">
                Selected Works &amp; Systems.
              </h1>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
                A curated collection of web applications, backend architectures,
                and infrastructure setups engineered for speed, clarity, and
                real-world reliability.
              </p>
            </div>

            {/* Filter Tabs + Search Input */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-border/70">
              <div className="flex flex-wrap items-center gap-1.5">
                {filterTabs.map((tab) => {
                  const isActive = categoryFilter === tab.id;
                  return (
                    <Button
                      key={tab.id}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCategoryFilter(tab.id)}
                      className={cn(
                        "h-8 px-3.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer",
                        isActive
                          ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background"
                          : "border-border bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      {tab.dotClass && (
                        <span
                          className={cn(
                            "size-1.5 rounded-full shrink-0",
                            isActive ? "bg-background" : tab.dotClass
                          )}
                        />
                      )}
                      <span>{tab.label}</span>
                      <span
                        className={cn(
                          "ml-1 text-[9px]",
                          isActive ? "opacity-75" : "opacity-60"
                        )}
                      >
                        ({tab.count})
                      </span>
                    </Button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-64">
                <HugeiconsIcon
                  icon={Search01Icon}
                  className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or stack..."
                  aria-label="Search projects"
                  className="w-full h-8 pl-8 pr-3 rounded-full border border-border bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground/60 transition-colors"
                />
              </div>
            </div>
          </Card>

          {/* Right Wireframe Summary Bento Card (4 cols) */}
          <Card className="lg:col-span-4 relative overflow-hidden justify-between gap-6 p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <svg
              viewBox="0 0 220 150"
              className="pointer-events-none absolute -right-4 -bottom-4 w-56 h-40 text-foreground/15 dark:text-foreground/10"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="170" cy="125" r="32" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="60" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="90" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="122" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="60" y2="0" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="115" y2="0" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="0" y2="80" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-foreground">
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                  <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10 2 A8 8 0 0 1 10 18 Z" fill="currentColor" />
                </svg>
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                  <path
                    d="M10 1v18M1 10h18M3.6 3.6l12.8 12.8M16.4 3.6L3.6 16.4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {"SYS // STATS"}
              </span>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-4">
              <div className="flex flex-col">
                <span className="text-5xl font-black tracking-tighter text-foreground leading-none">
                  {String(filteredProjects.length).padStart(2, "0")}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mt-2">
                  VISIBLE PROJECTS
                </span>
              </div>

              <div className="flex flex-col items-end font-mono text-[10px] text-muted-foreground gap-1">
                <span>{`${categoryCounts.work} CLIENT & WORK`}</span>
                <span>{`${categoryCounts.academic} ACADEMIC`}</span>
                <span>{`${categoryCounts.personal} PERSONAL`}</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 pt-2">
              <Button
                asChild
                className="flex-1 h-9 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all"
              >
                <Link href="/contact">
                  <span>Start a project</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                </Link>
              </Button>
            </div>
          </Card>
        </div>

        {/* PROJECTS BENTO GRID */}
        {filteredProjects.length === 0 ? (
          <Card className="p-12 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none flex flex-col items-center justify-center text-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {"EMPTY // 00"}
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-foreground">
              No projects match your current filter.
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCategoryFilter("all");
                setSearchQuery("");
              }}
              className="mt-1 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-xs uppercase"
            >
              Reset Filter
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2.5 w-full">
            {filteredProjects.map((project) => {
              const originalIndex = projects.findIndex(
                (p) => p.slug === project.slug
              );
              return (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  index={originalIndex >= 0 ? originalIndex : 0}
                  imageHeightClass="h-48"
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
