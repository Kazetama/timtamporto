"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  ArrowRight02Icon,
  Download04Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PROFILE_INFO, PROJECTS, ROLES } from "@/constants/portfolio";
import type { CvDocumentMeta } from "@/lib/cv-db";

const CORE_STACK = [
  { code: "LV", label: "Laravel", tone: "bg-rose-500 text-white" },
  { code: "PH", label: "PHP", tone: "bg-foreground text-background" },
  { code: "PG", label: "PostgreSQL", tone: "bg-blue-500 text-white" },
  { code: "DK", label: "Docker", tone: "bg-amber-400 text-zinc-950" },
];

export function HeroSection({
  projectCount = PROJECTS.length,
  activeCv = null,
}: {
  projectCount?: number;
  activeCv?: CvDocumentMeta | null;
}) {
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = ROLES[currentRoleIndex];

    if (!isDeleting && currentText === currentWord) {
      const pauseTimer = setTimeout(() => setIsDeleting(true), 2000);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && currentText === "") {
      const nextTimer = setTimeout(() => {
        setIsDeleting(false);
        setCurrentRoleIndex((prev) => (prev + 1) % ROLES.length);
      }, 250);
      return () => clearTimeout(nextTimer);
    }

    const typeSpeed = isDeleting ? 35 : 75;
    const timeout = setTimeout(() => {
      setCurrentText((prev) =>
        isDeleting
          ? currentWord.substring(0, prev.length - 1)
          : currentWord.substring(0, prev.length + 1)
      );
    }, typeSpeed);

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, currentRoleIndex]);

  return (
    <section className="w-full flex flex-col gap-2.5">
      {/* TOP HERO BENTO ROW (8 + 4 Split matching Reference) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
        {/* Left Main Display Tile (8 cols) */}
        <Card className="lg:col-span-8 relative overflow-hidden justify-between gap-6 p-6 sm:p-8 md:p-10 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
          {/* Top Micro Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="h-6 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-semibold uppercase tracking-widest text-foreground"
              >
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {PROFILE_INFO.status}
              </Badge>
              <span className="font-mono text-[11px] text-muted-foreground">
                {PROFILE_INFO.username}
              </span>
            </div>

            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              PORTFOLIO // 2026
            </span>
          </div>

          {/* Massive Editorial Headline + Yellow Editorial Arrow */}
          <div className="flex flex-col gap-4 my-2">
            <div className="relative flex flex-wrap items-end gap-3">
              <h1 className="text-4xl sm:text-6xl xl:text-[64px] font-black tracking-tighter text-foreground leading-[0.95]">
                Wujudkan ide,
                <br />
                melampaui
                <br />
                batas.
              </h1>

              {/* Playful yellow curved arrow pointing right toward visual tile */}
              <svg
                viewBox="0 0 84 48"
                fill="none"
                className="hidden sm:block w-16 h-10 text-amber-400 mb-3 ml-2 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M4 34C22 8 50 6 76 22"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M64 11L78 23L61 29"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Dynamic Typing Role Pill Strip */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                ROLE:
              </span>
              <div className="inline-flex items-center min-h-[28px] px-3 py-1 rounded-full border border-border bg-muted/50">
                <span className="font-mono text-xs sm:text-sm font-bold text-foreground">
                  {currentText || "\u00A0"}
                </span>
                <span className="w-[2px] h-4 bg-foreground ml-1 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Signature CTA Pair matching Reference [Get in touch] [■] */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button
              asChild
              className="h-11 px-7 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-sm tracking-tight hover:brightness-105 transition-all"
            >
              <Link href="/contact">
                <span>Get in touch</span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="icon-lg"
              className="size-11 rounded-full border-border bg-background hover:bg-foreground hover:text-background transition-colors"
            >
              <Link href="/projects" aria-label="View Projects">
                <span className="size-2.5 rounded-[2px] bg-current" />
              </Link>
            </Button>

            {activeCv && (
              <Button
                asChild
                variant="outline"
                className="h-11 px-5 rounded-full border-border bg-muted/40 hover:bg-foreground hover:text-background font-mono text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <a
                  href="/api/cv?download=1"
                  title={`${activeCv.title} (${activeCv.filename})`}
                >
                  <HugeiconsIcon icon={Download04Icon} className="size-4" />
                  <span>Download CV</span>
                </a>
              </Button>
            )}

            <Button
              asChild
              variant="outline"
              className="h-11 px-5 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-xs uppercase tracking-wider transition-colors ml-auto"
            >
              <Link href="/projects">
                <span>Selected Works</span>
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-4" />
              </Link>
            </Button>
          </div>
        </Card>

        {/* Right Portrait & Kinetic Typography Tile (4 cols) */}
        <Card className="lg:col-span-4 relative overflow-hidden justify-between p-5 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none min-h-[300px] lg:min-h-0 group">
          {/* Top Geometric Ornaments (Half-moon, Circle-dot, Starburst) */}
          <div className="relative z-20 flex items-center justify-between">
            <div className="flex items-center gap-2 text-foreground">
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M10 2 A8 8 0 0 1 10 18 Z" fill="currentColor" />
              </svg>
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="10" cy="10" r="2.2" fill="currentColor" />
              </svg>
            </div>
            <svg viewBox="0 0 20 20" className="size-4 text-foreground" aria-hidden="true">
              <path
                d="M10 1v18M1 10h18M3.6 3.6l12.8 12.8M16.4 3.6L3.6 16.4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Scattered Kinetic Typography on Right Edge (Echoing "V t u ir al") */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-3 top-14 bottom-12 z-10 flex flex-col justify-between items-end font-black text-2xl sm:text-3xl leading-none tracking-tighter text-foreground/85"
          >
            <span className="rotate-6">P</span>
            <span className="-rotate-12 mr-3">r</span>
            <span className="rotate-12">a</span>
            <span className="-rotate-6 mr-2">t</span>
            <span className="rotate-12 text-foreground/40">a</span>
            <span className="-rotate-12 mr-1 text-foreground/40">m</span>
            <span className="rotate-6 text-foreground/40">a</span>
          </div>

          {/* High-Contrast Monochrome Portrait + Iridescent Holographic Pill */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4">
            <div className="relative w-40 h-44 sm:w-44 sm:h-48 rounded-2xl overflow-hidden border border-border bg-muted shadow-sm">
              <Image
                src={PROFILE_INFO.avatarUrl}
                alt={PROFILE_INFO.name}
                fill
                sizes="(max-width: 1024px) 176px, 200px"
                priority
                className="object-cover grayscale contrast-125 transition-transform duration-700 group-hover:scale-105"
              />
              {/* Holographic gradient pill overlay reminiscent of reference visor */}
              <div className="absolute top-3 left-3 right-3 h-3 rounded-full bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] opacity-90 shadow-xs" />
            </div>
          </div>

          {/* Bottom Micro Label */}
          <div className="relative z-20 flex items-center justify-between pt-2 border-t border-border/70">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
              {`${PROFILE_INFO.name.split(" ")[0]} // DEV`}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              IDN.07°S
            </span>
          </div>
        </Card>
      </div>

      {/* BOTTOM 3-CARD BENTO ROW (Echoing Reference Lower Strip: Quote, Stack/Team, 3D Wireframe) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
        {/* Card A: Editorial Quote / Bio Card (4 cols) */}
        <Card className="lg:col-span-4 justify-between gap-5 p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-foreground/90 leading-relaxed font-medium">
              {PROFILE_INFO.description}
            </p>
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              className="size-4 text-foreground shrink-0 mt-0.5"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <span className="font-black text-xs tracking-wider uppercase text-foreground">
              ABOUT // BIO
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              01
            </span>
          </div>
        </Card>

        {/* Card B: Collaboration & Core Stack Overlap Card (4 cols) */}
        <Card className="lg:col-span-4 justify-between gap-5 p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-base font-extrabold tracking-tight text-foreground leading-snug">
              Engineering reliable Laravel web systems, clean REST APIs, and scalable databases.
            </h3>
            <Link
              href="/contact"
              className="text-xs font-semibold text-foreground underline underline-offset-4 hover:text-muted-foreground transition-colors w-fit"
            >
              Work with me
            </Link>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {/* Overlapping Circular Tech Badges (Echoing overlapping avatars in reference) */}
            <div className="flex items-center -space-x-2">
              {CORE_STACK.map((item) => (
                <span
                  key={item.code}
                  title={item.label}
                  className={`size-8 rounded-full border-2 border-background dark:border-zinc-900 flex items-center justify-center font-mono text-[10px] font-bold shadow-xs ${item.tone}`}
                >
                  {item.code}
                </span>
              ))}
            </div>
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground text-right leading-tight">
              CORE TECH
              <br />
              STACK
            </span>
          </div>
        </Card>

        {/* Card C: Architectural Wireframe Display Card (4 cols - Echoing "3D" Tile) */}
        <Link href="/dashboard" className="lg:col-span-4 group block focus:outline-none">
          <Card className="relative overflow-hidden h-full min-h-[190px] justify-between p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none transition-colors hover:border-foreground/50">
            {/* Perspective Wireframe Globe/Grid SVG */}
            <svg
              viewBox="0 0 220 150"
              className="pointer-events-none absolute -right-4 -bottom-4 w-52 h-36 text-foreground/20 dark:text-foreground/15 transition-transform duration-500 group-hover:scale-105"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="170" cy="125" r="32" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="60" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="90" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="122" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="154" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="60" y2="0" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="115" y2="0" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="0" y2="80" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-4xl sm:text-5xl font-black tracking-tighter text-foreground leading-none">
                  {`${String(projectCount).padStart(2, "0")}+`}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mt-1.5">
                  SHIPPED PROJECTS
                </span>
              </div>

              <span className="size-8 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
              </span>
            </div>

            <Separator className="relative z-10 bg-transparent" />

            <div className="relative z-10 flex items-center justify-between">
              <svg viewBox="0 0 20 20" className="size-5 text-foreground" aria-hidden="true">
                <path
                  d="M10 1v18M1 10h18M3.6 3.6l12.8 12.8M16.4 3.6L3.6 16.4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
                DASHBOARD ↗
              </span>
            </div>
          </Card>
        </Link>
      </div>
    </section>
  );
}
