import Link from "next/link";
import { redirect } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AccountLogoutButton } from "@/components/AccountLogoutButton";
import { getCurrentUser } from "@/lib/auth";
import { getTursoClient } from "@/lib/turso";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const db = getTursoClient();
  const [usersCountRes, activeSessionsRes] = await Promise.all([
    db.execute(`SELECT COUNT(*) AS total FROM users`),
    db.execute({
      sql: `SELECT COUNT(*) AS total FROM sessions WHERE user_id = ? AND expires_at > ?`,
      args: [user.id, new Date().toISOString()],
    }),
  ]);

  const totalUsers = Number(usersCountRes.rows[0]?.total ?? 1);
  const activeSessions = Number(activeSessionsRes.rows[0]?.total ?? 1);

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0">
      <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* TOP BENTO HEADER CLUSTER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge
                variant="outline"
                className="h-6 px-2.5 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
              >
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {"SESSION // VERIFIED"}
              </Badge>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {`ROLE: ${user.role.toUpperCase()}`}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-foreground leading-[0.98]">
                {`Welcome, ${user.name}.`}
              </h1>
              <p className="text-sm text-muted-foreground">
                Sesi autentikasi kamu aktif dan tervalidasi langsung ke database
                Turso.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/70">
              {user.role === "admin" && (
                <Button
                  asChild
                  className="h-10 px-6 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all"
                >
                  <Link href="/admin">
                    <span>Open Admin Panel</span>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
                  </Link>
                </Button>
              )}
              <Button
                asChild
                variant="outline"
                className="h-10 px-5 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-xs uppercase tracking-wider"
              >
                <Link href="/dashboard">
                  <span>Dashboard</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                </Link>
              </Button>
              <AccountLogoutButton />
            </div>
          </Card>

          <Card className="lg:col-span-4 relative overflow-hidden justify-between gap-5 p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <svg
              viewBox="0 0 220 150"
              className="pointer-events-none absolute -right-4 -bottom-4 w-52 h-36 text-foreground/15 dark:text-foreground/10"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="170" cy="125" r="32" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="60" stroke="currentColor" strokeWidth="1" />
              <circle cx="170" cy="125" r="90" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {"TURSO // DB"}
              </span>
              <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                LIVE
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-1">
              <span className="text-3xl font-black tracking-tighter text-foreground">
                {`${activeSessions} ACTIVE`}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                SESSIONS FOR THIS ACCOUNT
              </span>
            </div>

            <div className="relative z-10 pt-2 border-t border-border/70 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span>{`TOTAL USERS: ${totalUsers}`}</span>
              <span>ap-northeast-1</span>
            </div>
          </Card>
        </div>

        {/* PROFILE DETAILS BENTO */}
        <Card className="p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {"01 // ACCOUNT DETAILS"}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              READONLY
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="flex flex-col gap-1 p-4 rounded-2xl border border-border/70 bg-muted/25">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Name
              </span>
              <span className="text-sm font-bold text-foreground truncate">
                {user.name}
              </span>
            </div>

            <div className="flex flex-col gap-1 p-4 rounded-2xl border border-border/70 bg-muted/25">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Email
              </span>
              <span className="text-sm font-bold text-foreground truncate">
                {user.email}
              </span>
            </div>

            <div className="flex flex-col gap-1 p-4 rounded-2xl border border-border/70 bg-muted/25">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Role
              </span>
              <span className="text-sm font-bold text-foreground uppercase">
                {user.role}
              </span>
            </div>

            <div className="flex flex-col gap-1 p-4 rounded-2xl border border-border/70 bg-muted/25">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                User ID
              </span>
              <span className="font-mono text-xs font-semibold text-foreground truncate">
                {user.id}
              </span>
            </div>
          </div>

          <Separator className="bg-border/60" />

          <p className="font-mono text-[11px] text-muted-foreground">
            {`Registered at ${user.created_at} · Siap dihubungkan ke tabel contacts atau projects dinamis jika dibutuhkan nanti.`}
          </p>
        </Card>
      </div>
    </div>
  );
}
