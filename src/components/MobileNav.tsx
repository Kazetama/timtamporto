"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { SidebarLeft01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NAV_ITEMS, SidebarContent } from "@/components/SidebarContent";
import { PROFILE_INFO } from "@/constants/portfolio";
import type { CvDocumentMeta } from "@/lib/cv-db";
import { cn } from "@/lib/utils";

export function MobileNav({
  activeCv = null,
}: {
  activeCv?: CvDocumentMeta | null;
}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* 1. Sticky Top Swiss-Brutalist Bento Header (Mobile Only) */}
      <header className="sticky top-0 z-40 md:hidden px-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] bg-transparent pointer-events-none">
        <Card
          size="sm"
          className="pointer-events-auto flex-row items-center justify-between gap-2 py-2 px-2.5 sm:px-3 rounded-2xl border border-border/90 bg-background/95 dark:bg-zinc-950/95 backdrop-blur-xl ring-0 shadow-sm"
        >
          {/* Left: Mini Monochrome Portrait + Wordmark + Status */}
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="relative size-8 rounded-lg overflow-hidden border border-border bg-muted shrink-0"
            >
              <Image
                src="/images/profile.webp"
                alt={PROFILE_INFO.name}
                fill
                sizes="32px"
                priority
                className="object-cover object-top grayscale contrast-125"
              />
              <div className="absolute inset-x-0.5 bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4]" />
            </Link>

            <div className="flex items-center gap-1.5 min-w-0">
              <Link
                href="/"
                className="font-extrabold tracking-tighter text-xs text-foreground truncate"
              >
                KAZEETAMA
                <span className="hidden sm:inline font-mono text-[9px] text-muted-foreground font-normal">
                  ®26
                </span>
              </Link>
              <span
                className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0 sm:hidden"
                aria-label="Available"
              />
              <Badge
                variant="outline"
                className="hidden sm:inline-flex h-5 px-1.5 font-mono text-[8px] uppercase tracking-wider rounded-full border-border bg-muted/50 text-foreground shrink-0"
              >
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Open
              </Badge>
            </div>
          </div>

          {/* Right: Compact Theme Switch + Bento Sidebar Trigger */}
          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeToggle compact />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(true)}
              aria-label="Open mobile sidebar"
              className="h-7 px-2.5 rounded-full border-border bg-foreground text-background hover:bg-foreground/90 hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider gap-1.5"
            >
              <HugeiconsIcon icon={Menu01Icon} className="size-3.5" />
              <span>Menu</span>
            </Button>
          </div>
        </Card>
      </header>

      {/* 2. Slide-In Left Bento Sidebar Drawer (Matches Desktop Sidebar 1:1) */}
      <Drawer open={open} onOpenChange={setOpen} direction="left">
        <DrawerContent className="before:hidden inset-y-0 left-0 w-[min(290px,86vw)] p-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] rounded-none border-r border-border/90 bg-zinc-100/95 dark:bg-zinc-950 overflow-y-auto scrollbar-none">
          <DrawerTitle className="sr-only">Navigation Sidebar</DrawerTitle>
          <SidebarContent
            activeCv={activeCv}
            onNavigate={() => setOpen(false)}
            onClose={() => setOpen(false)}
          />
        </DrawerContent>
      </Drawer>

      {/* 3. Floating Bottom Swiss-Brutalist Thumb Dock (Mobile Only) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-2.5 z-40 md:hidden flex justify-center pointer-events-none"
      >
        <div className="pointer-events-auto w-full max-w-md bg-background/95 dark:bg-zinc-950/95 backdrop-blur-xl border border-border/90 rounded-2xl p-1 flex items-center gap-1 shadow-xl">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.name}
                className={cn(
                  "h-10 rounded-xl flex items-center justify-center gap-1.5 transition-all duration-200 border min-w-0",
                  isActive
                    ? "flex-[1.5] px-2.5 bg-foreground text-background border-foreground font-bold shadow-xs"
                    : "flex-1 px-1.5 border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70"
                )}
              >
                <HugeiconsIcon icon={item.icon} className="size-[18px] shrink-0" />
                {isActive && (
                  <span className="text-[11px] font-bold tracking-tight truncate">
                    {item.shortName}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="w-px h-6 bg-border/80 mx-0.5 shrink-0" />

          {/* Quick Sidebar Trigger from Bottom Dock */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setOpen(true)}
            aria-label="Open full sidebar"
            className="size-10 rounded-xl border border-border/70 bg-gradient-to-br from-[#FFAE88]/25 via-[#F794D1]/25 to-[#63C5F4]/25 text-foreground hover:brightness-105 shrink-0"
          >
            <HugeiconsIcon icon={SidebarLeft01Icon} className="size-[18px]" />
          </Button>
        </div>
      </nav>
    </>
  );
}
