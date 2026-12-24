"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  Folder01Icon,
  Home01Icon,
  InboxIcon,
  LockPasswordIcon,
  Menu01Icon,
  Pdf01Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AccountLogoutButton } from "@/components/AccountLogoutButton";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  user: AuthUser;
  unreadMessages?: number;
}

interface AdminSidebarContentProps {
  user: AuthUser;
  unreadMessages?: number;
  onNavigate?: () => void;
  onClose?: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function AdminSidebarContent({
  user,
  unreadMessages = 0,
  onNavigate,
  onClose,
}: AdminSidebarContentProps) {
  const pathname = usePathname();
  const isAdmin = user.role === "admin";
  const initials = getInitials(user.name);

  const navItems = [
    ...(isAdmin
      ? [
          {
            code: "01",
            label: "Projects CMS",
            href: "/admin",
            icon: Folder01Icon,
            exact: true,
            badgeCount: 0,
          },
          {
            code: "02",
            label: "Work & Leadership",
            href: "/admin/experience",
            icon: Briefcase01Icon,
            exact: false,
            badgeCount: 0,
          },
          {
            code: "03",
            label: "Inbox",
            href: "/admin/messages",
            icon: InboxIcon,
            exact: false,
            badgeCount: unreadMessages,
          },
          {
            code: "04",
            label: "Resume / CV",
            href: "/admin/cv",
            icon: Pdf01Icon,
            exact: false,
            badgeCount: 0,
          },
        ]
      : []),
    {
      code: isAdmin ? "05" : "01",
      label: "Account",
      href: "/account",
      icon: LockPasswordIcon,
      exact: false,
      badgeCount: 0,
    },
  ];

  return (
    <div className="flex flex-col gap-2 h-full">
      {/* 1. Admin Console Brand & User Card */}
      <Card
        size="sm"
        className="gap-3.5 py-3.5 px-3.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
      >
        <div className="flex items-center justify-between gap-2">
          <Link
            href={isAdmin ? "/admin" : "/account"}
            onClick={onNavigate}
            className="font-extrabold tracking-tighter text-sm text-foreground flex items-center gap-1.5"
          >
            <span>KAZEETAMA</span>
            <span className="font-mono text-[9px] text-muted-foreground font-normal">
              CMS
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className="h-5 px-2 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400"
            >
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </Badge>

            {onClose && (
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={onClose}
                aria-label="Close admin sidebar"
                className="rounded-full border-border bg-muted/50 text-foreground hover:bg-foreground hover:text-background"
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
              </Button>
            )}
          </div>
        </div>

        <Separator className="bg-border/70" />

        {/* Logged-in Admin Identity */}
        <div className="flex items-center gap-3">
          <div className="relative size-11 rounded-xl border border-foreground/15 bg-gradient-to-br from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-black text-xs tracking-tight flex items-center justify-center shrink-0 shadow-xs">
            {initials}
          </div>

          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-extrabold tracking-tight text-foreground truncate">
              {user.name}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground truncate">
              {user.email}
            </span>
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-foreground/75 mt-0.5">
              {`ROLE // ${user.role}`}
            </span>
          </div>
        </div>
      </Card>

      {/* 2. Admin Navigation Index Card */}
      <Card
        size="sm"
        className="flex-1 gap-2 py-3 px-2.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none min-h-0"
      >
        <div className="flex items-center justify-between px-1.5 pb-1">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            ADMIN // NAV
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            {`0${navItems.length}`}
          </span>
        </div>

        <nav className="flex flex-col gap-1" aria-label="Admin Sidebar">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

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
                        isActive
                          ? "text-background/75"
                          : "text-muted-foreground/70"
                      )}
                    >
                      {item.code}
                    </span>
                    <HugeiconsIcon
                      icon={item.icon}
                      className="size-4 shrink-0"
                    />
                    <span className="text-[13px] tracking-tight truncate">
                      {item.label}
                    </span>
                  </span>

                  {item.badgeCount > 0 ? (
                    <span
                      className={cn(
                        "h-5 min-w-5 px-1.5 rounded-full font-mono text-[9px] font-bold flex items-center justify-center shrink-0",
                        isActive
                          ? "bg-background text-foreground"
                          : "bg-amber-500 text-zinc-950"
                      )}
                    >
                      {item.badgeCount}
                    </span>
                  ) : (
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      className={cn(
                        "size-3.5 shrink-0 transition-transform duration-200",
                        isActive
                          ? "opacity-100 translate-x-0"
                          : "opacity-0 -translate-x-1 group-hover/button:opacity-70 group-hover/button:translate-x-0"
                      )}
                    />
                  )}
                </Link>
              </Button>
            );
          })}
        </nav>

        <Separator className="my-2 bg-border/60" />

        {/* Public Site Shortcuts */}
        <div className="flex items-center justify-between px-1.5 pb-1">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            PUBLIC // SITE
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <Button
            asChild
            variant="ghost"
            className="w-full h-9 justify-between px-2.5 rounded-xl border border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 hover:border-border/60"
          >
            <Link href="/" onClick={onNavigate}>
              <span className="flex items-center gap-2.5 min-w-0">
                <HugeiconsIcon icon={Home01Icon} className="size-4 shrink-0" />
                <span className="text-[13px] tracking-tight truncate">
                  Back to Portfolio
                </span>
              </span>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-3.5 shrink-0 opacity-70"
              />
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            className="w-full h-9 justify-between px-2.5 rounded-xl border border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 hover:border-border/60"
          >
            <Link href="/projects" onClick={onNavigate}>
              <span className="flex items-center gap-2.5 min-w-0">
                <HugeiconsIcon
                  icon={Folder01Icon}
                  className="size-4 shrink-0"
                />
                <span className="text-[13px] tracking-tight truncate">
                  Public Projects
                </span>
              </span>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-3.5 shrink-0 opacity-70"
              />
            </Link>
          </Button>
        </div>
      </Card>

      {/* 3. Theme & Sign Out Card */}
      <Card
        size="sm"
        className="gap-2.5 py-3 px-3.5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
      >
        <ThemeToggle />
        <Separator className="bg-border/60" />
        <AccountLogoutButton compact className="w-full h-9 text-[11px]" />
      </Card>
    </div>
  );
}

export function AdminSidebar({
  user,
  unreadMessages = 0,
}: AdminSidebarProps) {
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === "admin";

  return (
    <>
      {/* Desktop Fixed Admin Sidebar */}
      <aside className="fixed top-0 left-0 h-screen w-[264px] hidden md:flex flex-col p-2.5 z-40 bg-zinc-100/90 dark:bg-zinc-950 overflow-y-auto scrollbar-none">
        <AdminSidebarContent user={user} unreadMessages={unreadMessages} />
      </aside>

      {/* Mobile Sticky Admin Topbar */}
      <header className="sticky top-0 z-40 md:hidden px-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] bg-transparent pointer-events-none">
        <Card
          size="sm"
          className="pointer-events-auto flex-row items-center justify-between gap-2 py-2 px-3 rounded-2xl border border-border/90 bg-background/95 dark:bg-zinc-950/95 backdrop-blur-xl ring-0 shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href={isAdmin ? "/admin" : "/account"}
              className="font-extrabold tracking-tighter text-xs text-foreground truncate"
            >
              KAZEETAMA
            </Link>
            <Badge
              variant="outline"
              className="h-5 px-2 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[8px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 shrink-0"
            >
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {isAdmin ? "Admin" : "Account"}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeToggle compact />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(true)}
              aria-label="Open admin menu"
              className="h-7 px-2.5 rounded-full border-border bg-foreground text-background hover:bg-foreground/90 hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider gap-1.5 cursor-pointer"
            >
              <HugeiconsIcon icon={Menu01Icon} className="size-3.5" />
              <span>Menu</span>
            </Button>
          </div>
        </Card>
      </header>

      {/* Mobile Slide-In Admin Drawer */}
      <Drawer open={open} onOpenChange={setOpen} direction="left">
        <DrawerContent className="before:hidden inset-y-0 left-0 w-[min(284px,86vw)] p-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] rounded-none border-r border-border/90 bg-zinc-100/95 dark:bg-zinc-950 overflow-y-auto scrollbar-none">
          <DrawerTitle className="sr-only">Admin Navigation Sidebar</DrawerTitle>
          <AdminSidebarContent
            user={user}
            unreadMessages={unreadMessages}
            onNavigate={() => setOpen(false)}
            onClose={() => setOpen(false)}
          />
        </DrawerContent>
      </Drawer>
    </>
  );
}
