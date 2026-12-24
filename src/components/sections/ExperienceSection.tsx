"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EXPERIENCES } from "@/constants/portfolio";
import type { Experience } from "@/app/types";

interface ExperienceItem extends Experience {
  id?: string;
}

interface ExperienceSectionProps {
  experiences?: ExperienceItem[];
}

function getTimelineRange(items: ExperienceItem[]): string {
  const years: number[] = [];
  let hasPresent = false;

  for (const item of items) {
    if (/sekarang|present|now/i.test(item.period)) {
      hasPresent = true;
    }
    const matches = item.period.match(/\b(19|20)\d{2}\b/g);
    if (matches) {
      for (const y of matches) {
        years.push(Number(y));
      }
    }
  }

  if (years.length === 0) return "TIMELINE";
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);

  if (hasPresent) return `${minYear} — PRESENT`;
  return minYear === maxYear ? `${minYear}` : `${minYear} — ${maxYear}`;
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const items: ExperienceItem[] = experiences ?? EXPERIENCES;
  const timelineRange = getTimelineRange(items);

  return (
    <section id="experience" className="flex flex-col gap-2.5 w-full">
      {/* Section Header Bento Bar */}
      <Card
        size="sm"
        className="flex-row flex-wrap items-center justify-between gap-3 py-4 px-5 sm:px-6 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-border bg-muted/60 text-foreground">
            03 // EXPERIENCE
          </span>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-foreground">
            Work &amp; Leadership
          </h2>
        </div>

        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {timelineRange}
        </span>
      </Card>

      {/* Architectural Bento Experience Cards */}
      <div className="flex flex-col gap-2.5 w-full">
        {items.length === 0 ? (
          <Card className="p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none text-center">
            <span className="font-mono text-xs text-muted-foreground">
              Belum ada data Work &amp; Leadership.
            </span>
          </Card>
        ) : (
          items.map((exp, idx) => (
            <Card
              key={exp.id ?? `${exp.role}-${exp.period}-${idx}`}
              className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none transition-colors hover:border-foreground/50"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Index, Period, Role, Organization */}
                <div className="lg:col-span-5 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-muted-foreground">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <Badge
                      variant="outline"
                      className="h-5 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-semibold text-foreground"
                    >
                      {exp.period}
                    </Badge>
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground leading-snug">
                    {exp.role}
                  </h3>

                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {exp.organization}
                  </span>
                </div>

                {/* Right Column: Description & Bullet Points */}
                <div className="lg:col-span-7 flex flex-col gap-3 lg:border-l lg:border-border/70 lg:pl-6">
                  {exp.description && (
                    <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                      {exp.description}
                    </p>
                  )}

                  {exp.points && exp.points.length > 0 && (
                    <ul className="flex flex-col gap-2">
                      {exp.points.map((point, pIdx) => (
                        <li
                          key={pIdx}
                          className="flex items-start gap-2.5 text-xs sm:text-[13px] text-muted-foreground leading-relaxed"
                        >
                          <span className="font-mono text-[10px] font-bold text-foreground mt-0.5 shrink-0">
                            →
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Bottom Swiss-Brutalist Collaboration Footer Bento */}
      <Card className="relative overflow-hidden p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              OPEN FOR COLLABORATION
            </span>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              Have a project in mind? Let&apos;s build it.
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              asChild
              className="h-10 px-6 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all"
            >
              <Link href="/contact">
                <span>Get in touch</span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}
