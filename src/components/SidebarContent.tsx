"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  Folder01Icon,
  DashboardSquare01Icon,
  Mail01Icon,
  ArrowUpRight01Icon,
  GithubIcon,
  Cancel01Icon,
  Download04Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PROFILE_INFO, SOCIAL_LINKS } from "@/constants/portfolio";
import type { CvDocumentMeta } from "@/lib/cv-db";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { code: "01", name: "Home", shortName: "Home", href: "/", icon: Home01Icon },
  { code: "02", name: "Projects", shortName: "Work", href: "/projects", icon: Folder01Icon },
  { code: "03", name: "Dashboard", shortName: "Stats", href: "/dashboard", icon: DashboardSquare01Icon },
  { code: "04", name: "Contact", shortName: "Mail", href: "/contact", icon: Mail01Icon },
];

interface SidebarContentProps {
  activeCv?: CvDocumentMeta | null;
  onNavigate?: () => void;
  onClose?: () => void;
}

export function SidebarContent({
  activeCv = null,
  onNavigate,
  onClose,
}: SidebarContentProps) {
  const pathname = usePathname();
  const githubLink =
    SOCIAL_LINKS.find((item) => item.id === "github")?.href ||
    "https://github.com/kazetama";

  return (
    <div className="flex flex-col gap-2 h-full">
      {/* 1. Brand & Hero Identity Bento Cell */}
      <Card
        size="sm"
        className="gap-3.5 py-3.5 px-3.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
      >
        {/* Top Swiss Wordmark & Geometric Ornaments */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className="font-extrabold tracking-tighter text-sm text-foreground flex items-center gap-1.5 group"
          >
            <span>KAZEETAMA</span>
            <span className="font-mono text-[9px] text-muted-foreground font-normal">
              ®26
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            {/* Geometric Swiss Ornaments (Half-circle & Starburst) */}
            <svg
              viewBox="0 0 16 16"
              className="size-3.5 text-foreground/80"
              aria-hidden="true"
            >
              <circle
                cx="8"
                cy="8"
                r="6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path d="M8 1.5 A6.5 6.5 0 0 1 8 14.5 Z" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 16 16"
              className="size-3.5 text-foreground/80"
              aria-hidden="true"
            >
              <path
                d="M8 1v14M1 8h14M3.05 3.05l9.9 9.9M12.95 3.05l-9.9 9.9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <Badge
              variant="outline"
              className="h-5 px-2 font-mono text-[9px] uppercase tracking-wider rounded-full border-border bg-muted/50 text-foreground"
            >
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Open
            </Badge>

            {onClose && (
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={onClose}
                aria-label="Close sidebar"
                className="rounded-full border-border bg-muted/50 text-foreground hover:bg-foreground hover:text-background ml-0.5"
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
              </Button>
            )}
          </div>
        </div>

        <Separator className="bg-border/70" />

        {/* Monochrome Portrait + High-Contrast Editorial Name */}
        <div className="relative flex items-center gap-3 pt-0.5">
          <div className="relative size-14 rounded-xl overflow-hidden border border-border bg-muted shrink-0 group">
            <Image
              src="/images/profile.webp"
              alt={PROFILE_INFO.name}
              fill
              sizes="56px"
              priority
              className="object-cover object-top grayscale contrast-125 transition-transform duration-500 group-hover:scale-105"
            />
            {/* Signature holographic visor strip */}
            <div className="absolute inset-x-1 bottom-1 h-1 rounded-full bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] opacity-90" />
          </div>

          <div className="flex flex-col min-w-0">
            <h2 className="text-[15px] font-extrabold tracking-tight leading-tight text-foreground truncate">
              {PROFILE_INFO.name}
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="font-mono text-[11px] text-muted-foreground truncate">
                {PROFILE_INFO.username}
              </span>
              {/* Playful yellow editorial arrow */}
              <svg
                viewBox="0 0 28 16"
                fill="none"
                className="w-5 h-3 text-amber-400 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M2 12C7 4 16 3 24 8"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M20 4L25 8.5L19.5 11"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Signature Reference CTA Pair: Gradient Pill + Circular Action */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <Button
            asChild
            className="flex-1 h-9 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 hover:shadow-sm transition-all"
          >
            <Link href="/contact" onClick={onNavigate}>
              <span>Get in touch</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </Link>
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="outline"
                size="icon"
                className="size-9 rounded-full border-border bg-background hover:bg-foreground hover:text-background transition-colors shrink-0"
              >
                <a
                  href={githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                >
                  <HugeiconsIcon icon={GithubIcon} className="size-4" />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">GitHub @kazetama</TooltipContent>
          </Tooltip>
        </div>

        {activeCv && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-full h-8 rounded-full border-border bg-muted/40 hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider justify-between px-3 transition-colors"
          >
            <a
              href="/api/cv?download=1"
              title={`${activeCv.title} (${activeCv.filename})`}
            >
              <span className="flex items-center gap-1.5 truncate">
                <HugeiconsIcon
                  icon={Download04Icon}
                  className="size-3.5 shrink-0"
                />
                <span className="truncate">Download CV</span>
              </span>
              <span className="text-[9px] opacity-65 shrink-0">PDF</span>
            </a>
          </Button>
        )}
      </Card>

      {/* 2. Navigation Index Bento Cell */}
      <Card
        size="sm"
        className="flex-1 gap-2 py-3 px-2.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none min-h-0"
      >
        <div className="flex items-center justify-between px-1.5 pb-1">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            INDEX // NAV
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            0{NAV_ITEMS.length}
          </span>
        </div>

        <nav className="flex flex-col gap-1 flex-1" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            return (
              <Button
                key={item.href}
                asChild
                variant="ghost"
                className={cn(
                  "w-full h-9 justify-between px-2.5 rounded-xl font-medium transition-all duration-200 border",
                  isActive
                    ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background font-bold shadow-xs"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 hover:border-border/60"
                )}
              >
                <Link href={item.href} onClick={onNavigate}>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "font-mono text-[10px] tabular-nums",
                        isActive ? "text-background/75" : "text-muted-foreground/70"
                      )}
                    >
                      {item.code}
                    </span>
                    <HugeiconsIcon icon={item.icon} className="size-4 shrink-0" />
                    <span className="text-[13px] tracking-tight truncate">
                      {item.name}
                    </span>
                  </span>

                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    className={cn(
                      "size-3.5 shrink-0 transition-transform duration-200",
                      isActive
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-1 group-hover/button:opacity-70 group-hover/button:translate-x-0"
                    )}
                  />
                </Link>
              </Button>
            );
          })}
        </nav>
      </Card>

      {/* 3. Wireframe Focus Bento Cell (Inspired by the 3D Wireframe Tile) */}
      <Link href="/projects" onClick={onNavigate} className="group block focus:outline-none">
        <Card
          size="sm"
          className="relative overflow-hidden gap-1.5 py-3 px-3.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none transition-colors hover:border-foreground/50"
        >
          {/* Radial Perspective Wireframe SVG */}
          <svg
            viewBox="0 0 160 100"
            className="pointer-events-none absolute -right-4 -bottom-4 w-32 h-24 text-foreground/15 dark:text-foreground/10 transition-transform duration-500 group-hover:scale-105"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="130" cy="85" r="24" stroke="currentColor" strokeWidth="1" />
            <circle cx="130" cy="85" r="44" stroke="currentColor" strokeWidth="1" />
            <circle cx="130" cy="85" r="66" stroke="currentColor" strokeWidth="1" />
            <circle cx="130" cy="85" r="90" stroke="currentColor" strokeWidth="1" />
            <line x1="130" y1="85" x2="20" y2="20" stroke="currentColor" strokeWidth="1" />
            <line x1="130" y1="85" x2="55" y2="0" stroke="currentColor" strokeWidth="1" />
            <line x1="130" y1="85" x2="95" y2="0" stroke="currentColor" strokeWidth="1" />
            <line x1="130" y1="85" x2="10" y2="65" stroke="currentColor" strokeWidth="1" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
              CURRENT // ROLE
            </span>
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              className="size-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
            />
          </div>

          <div className="relative z-10 flex flex-col">
            <span className="text-sm font-extrabold tracking-tight text-foreground">
              {PROFILE_INFO.currentRole}
            </span>
            <span className="text-[11px] text-muted-foreground leading-snug line-clamp-1">
              {PROFILE_INFO.currentAffiliation}
            </span>
          </div>
        </Card>
      </Link>

      {/* 4. Bottom Theme & Location Bento Cell */}
      <Card
        size="sm"
        className="gap-2 py-2.5 px-3.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
      >
        <ThemeToggle />
        <Separator className="bg-border/60" />
        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
          <span>KEDIRI, ID</span>
          <Link
            href="/admin"
            onClick={onNavigate}
            className="text-foreground font-bold hover:underline underline-offset-4"
          >
            {"ADMIN ↗"}
          </Link>
        </div>
      </Card>
    </div>
  );
}
