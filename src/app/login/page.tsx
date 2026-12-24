"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
  LockPasswordIcon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [dbStatus, setDbStatus] = useState<"checking" | "connected" | "error">(
    "checking"
  );
  const [setupRequired, setSetupRequired] = useState(false);
  const [signupAllowed, setSignupAllowed] = useState(true);

  useEffect(() => {
    async function checkAuthState() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) {
          setDbStatus("error");
          return;
        }
        const data = (await res.json()) as {
          authenticated: boolean;
          user?: { role?: string } | null;
          setupRequired: boolean;
          signupAllowed: boolean;
          dbStatus: string;
        };

        if (data.authenticated) {
          router.replace(data.user?.role === "admin" ? "/admin" : "/account");
          return;
        }

        setDbStatus(data.dbStatus === "connected" ? "connected" : "error");
        setSetupRequired(Boolean(data.setupRequired));
        setSignupAllowed(Boolean(data.signupAllowed));

        if (data.setupRequired) {
          setMode("register");
        }
      } catch {
        setDbStatus("error");
      }
    }

    checkAuthState();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (mode === "register" && name.trim().length < 2) {
      setErrorMsg("Nama minimal 2 karakter.");
      return;
    }
    if (!email.trim() || !password) {
      setErrorMsg("Email dan kata sandi wajib diisi.");
      return;
    }
    if (mode === "register" && password.length < 8) {
      setErrorMsg("Kata sandi minimal 8 karakter.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        error?: string;
        user?: { role?: string };
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Autentikasi gagal. Periksa kembali data Anda.");
        return;
      }

      router.push(data.user?.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke server autentikasi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 px-3 sm:px-5 py-4 sm:py-8 flex items-center">
      <div className="w-full max-w-5xl mx-auto flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* ROW 1: HEADER BENTO CLUSTER (8 + 4 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          {/* Left Header Card */}
          <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 px-3.5 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider"
              >
                <Link href="/">
                  <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3.5" />
                  <span>Back to Home</span>
                </Link>
              </Button>

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hidden sm:inline">
                  {"AUTH // TURSO LIBSQL"}
                </span>
                <ThemeToggle compact />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="h-6 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-semibold uppercase tracking-widest text-foreground"
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      dbStatus === "connected"
                        ? "bg-emerald-500 animate-pulse"
                        : dbStatus === "checking"
                        ? "bg-amber-400 animate-pulse"
                        : "bg-rose-500"
                    )}
                  />
                  {dbStatus === "connected"
                    ? "TURSO DB // CONNECTED"
                    : dbStatus === "checking"
                    ? "CHECKING DB..."
                    : "DB ERROR"}
                </Badge>
              </div>

              <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-foreground leading-[0.98]">
                {mode === "login"
                  ? "Access & Session Portal."
                  : "Create Turso Account."}
              </h1>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
                Autentikasi berbasis session HTTP-Only cookie dan hashing{" "}
                <strong className="text-foreground">scrypt</strong> yang
                tersimpan langsung di database serverless Turso.
              </p>
            </div>

            {/* Mode Switcher */}
            {signupAllowed && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/70">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg("");
                  }}
                  className={cn(
                    "h-8 px-4 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors",
                    mode === "login"
                      ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  01 // Sign In
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg("");
                  }}
                  className={cn(
                    "h-8 px-4 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors",
                    mode === "register"
                      ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  02 // Register
                </Button>
              </div>
            )}
          </Card>

          {/* Right Wireframe DB Telemetry Card */}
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
              <circle cx="170" cy="125" r="122" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="60" y2="0" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span className="size-9 rounded-full border border-border bg-muted/40 flex items-center justify-center text-foreground">
                <HugeiconsIcon icon={LockPasswordIcon} className="size-4" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {"SQLITE // EDGE"}
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                STORAGE ENGINE
              </span>
              <span className="text-2xl sm:text-3xl font-black tracking-tighter text-foreground">
                Turso libSQL
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                Zero idle pause · Persistent sessions
              </span>
            </div>

            <div className="relative z-10 pt-2 border-t border-border/70 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span>{setupRequired ? "0 USERS (INIT)" : "AUTH ACTIVE"}</span>
              <span>HTTP-ONLY</span>
            </div>
          </Card>
        </div>

        {/* ROW 2: LOGIN / REGISTER FORM BENTO */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full items-start">
          {/* Form Card (7 cols) */}
          <Card className="lg:col-span-7 p-5 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-5">
            {setupRequired && (
              <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex flex-col gap-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  FIRST-TIME SETUP
                </span>
                <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                  Database Turso masih kosong. Akun pertama yang didaftarkan di
                  sini akan otomatis menjadi <strong>Admin</strong>.
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm font-medium text-rose-600 dark:text-rose-400">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === "register" && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-name"
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Teuku Aryansyah Pratama"
                    disabled={isLoading}
                    className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:bg-background focus:border-foreground transition-colors disabled:opacity-50"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="auth-email"
                  className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Email *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  disabled={isLoading}
                  className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:bg-background focus:border-foreground transition-colors disabled:opacity-50"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Kata Sandi *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  disabled={isLoading}
                  className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:bg-background focus:border-foreground transition-colors disabled:opacity-50"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 mt-1 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-sm tracking-tight hover:brightness-105 transition-all cursor-pointer"
              >
                <span>
                  {isLoading
                    ? "Memproses..."
                    : mode === "login"
                    ? "Masuk ke Akun"
                    : setupRequired
                    ? "Buat Akun Admin Pertama"
                    : "Daftar Akun"}
                </span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
              </Button>
            </form>
          </Card>

          {/* Security Details Card (5 cols) */}
          <Card className="lg:col-span-5 p-6 sm:p-7 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {"SPEC // SECURITY"}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                TURSO
              </span>
            </div>

            <div className="flex flex-col gap-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] uppercase text-foreground font-bold">
                  Password Hashing
                </span>
                <span>
                  Node <code className="font-mono text-xs">scrypt</code> + 16-byte
                  random salt &amp; timing-safe check.
                </span>
              </div>
              <Separator className="bg-border/60" />
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] uppercase text-foreground font-bold">
                  Session Storage
                </span>
                <span>
                  Token acak 256-bit di-hash SHA-256 ke tabel{" "}
                  <code className="font-mono text-xs">sessions</code> Turso
                  dengan masa aktif 7 hari.
                </span>
              </div>
              <Separator className="bg-border/60" />
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] uppercase text-foreground font-bold">
                  Anti-Pause Guarantee
                </span>
                <span>
                  Berjalan di Turso (libSQL) tanpa auto-pause mingguan seperti
                  Supabase free tier.
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
