"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  RefreshIcon,
  GithubIcon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type {
  GithubUserData,
  GithubRepo,
  ContributionDay,
  LanguageStat,
  SpotifyData,
} from "./types";

const FALLBACK_USER: GithubUserData = {
  login: "Kazetama",
  avatar_url: "https://github.com/kazetama.png",
  name: "Teuku Aryansyah Pratama",
  company: "Student at Dian Nuswantoro University",
  bio: "Full-stack web developer focusing on Laravel-based information systems and educational data platforms.",
  public_repos: 18,
  followers: 9,
  following: 15,
  location: "Kediri, East Java, Indonesia",
  created_at: "2025-09-24T03:42:07Z",
};

const FALLBACK_REPOS: GithubRepo[] = [
  {
    name: "SafeSteps-AI",
    language: "TypeScript",
    stargazers_count: 0,
    html_url: "https://github.com/Kazetama/SafeSteps-AI",
    description:
      "Web application incorporating AI for public safety, emergency tracking, and warning notifications.",
    updated_at: "2026-06-12T00:00:00Z",
  },
  {
    name: "Dinus-fun-run",
    language: "Python",
    stargazers_count: 0,
    html_url: "https://github.com/Kazetama/Dinus-fun-run",
    description:
      "Event registration, run tracking, and leaderboard system for campus fun run events.",
    updated_at: "2026-06-10T00:00:00Z",
  },
  {
    name: "kasir-saas",
    language: "TypeScript",
    stargazers_count: 0,
    html_url: "https://github.com/Kazetama/kasir-saas",
    description:
      "Multi-tenant point of sales (POS) SaaS system for small and medium retail businesses.",
    updated_at: "2026-06-08T00:00:00Z",
  },
  {
    name: "absensi-berbasis-rfid",
    language: "TypeScript",
    stargazers_count: 0,
    html_url: "https://github.com/Kazetama/absensi-berbasis-rfid",
    description:
      "RFID-based student and staff attendance tracking system integrated with local network databases.",
    updated_at: "2026-06-05T00:00:00Z",
  },
  {
    name: "student-conduct-app",
    language: "TypeScript",
    stargazers_count: 0,
    html_url: "https://github.com/Kazetama/student-conduct-app",
    description:
      "System to track student achievements and disciplinary points for academic institutions.",
    updated_at: "2026-06-01T00:00:00Z",
  },
  {
    name: "tamarchi",
    language: "PHP",
    stargazers_count: 0,
    html_url: "https://github.com/Kazetama/tamarchi",
    description:
      "Laravel-based interactive landing page and administrative console.",
    updated_at: "2026-05-28T00:00:00Z",
  },
];

const FALLBACK_LANGUAGES: LanguageStat[] = [
  { name: "TypeScript", count: 4, percentage: 67, color: "bg-[#3178c6]" },
  { name: "Python", count: 1, percentage: 17, color: "bg-[#3572A5]" },
  { name: "PHP", count: 1, percentage: 16, color: "bg-[#4F5D95]" },
];

const REPO_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "bg-[#3178c6]",
  JavaScript: "bg-[#f1e05a]",
  Python: "bg-[#3572A5]",
  PHP: "bg-[#4F5D95]",
  Blade: "bg-[#f7523f]",
  HTML: "bg-[#e34c26]",
  CSS: "bg-[#563d7c]",
  SCSS: "bg-[#c6538c]",
  Go: "bg-[#00ADD8]",
  Rust: "bg-[#dea584]",
  Shell: "bg-[#89e051]",
  Dockerfile: "bg-[#384d54]",
  Java: "bg-[#b07219]",
  Kotlin: "bg-[#A97BFF]",
  Dart: "bg-[#00B4AB]",
  Vue: "bg-[#41b883]",
  "C++": "bg-[#f34b7d]",
  C: "bg-[#555555]",
  "Jupyter Notebook": "bg-[#DA5B0B]",
};

const INITIAL_REPO_LIMIT = 8;

const formatDuration = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const formatAccountAge = (createdAt: string) => {
  const created = new Date(createdAt);
  const now = new Date();
  const months =
    (now.getFullYear() - created.getFullYear()) * 12 +
    (now.getMonth() - created.getMonth());
  if (months < 12) {
    return `${Math.max(1, months)} MOS`;
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths > 0 ? `${years}Y ${remMonths}M` : `${years} YRS`;
};

const formatJoinDate = (createdAt: string) => {
  const date = new Date(createdAt);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `Since ${months[date.getMonth()]} ${date.getFullYear()}`;
};

export default function DashboardPage() {
  const [userData, setUserData] = useState<GithubUserData>(FALLBACK_USER);
  const [repos, setRepos] = useState<GithubRepo[]>(FALLBACK_REPOS);
  const [languages, setLanguages] =
    useState<LanguageStat[]>(FALLBACK_LANGUAGES);
  const [contributions, setContributions] = useState<ContributionDay[]>([]);
  const [totalContributions, setTotalContributions] = useState<number>(0);
  const [githubSource, setGithubSource] = useState<"loading" | "live" | "fallback">(
    "loading"
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAllRepos, setShowAllRepos] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  const [spotifyData, setSpotifyData] = useState<SpotifyData>({
    isPlaying: false,
    isRecentlyPlayed: false,
    song: "Connecting...",
    artist: "Checking Spotify playback status...",
    album: "",
    albumArtUrl: "",
  });

  const loadGithub = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/github");
      if (res.ok) {
        const json = await res.json();
        if (json.user) setUserData(json.user);
        if (Array.isArray(json.repos) && json.repos.length > 0) {
          setRepos(json.repos);
        }
        if (Array.isArray(json.languages) && json.languages.length > 0) {
          setLanguages(json.languages);
        }
        if (Array.isArray(json.contributions)) {
          setContributions(json.contributions);
        }
        if (typeof json.totalContributions === "number") {
          setTotalContributions(json.totalContributions);
        }
        setGithubSource(json.source === "live" ? "live" : "fallback");
      } else {
        setGithubSource("fallback");
      }
    } catch (err) {
      console.error("Failed loading GitHub telemetry:", err);
      setGithubSource("fallback");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadGithub();
  }, [loadGithub]);

  useEffect(() => {
    async function loadSpotify() {
      try {
        const res = await fetch("/api/spotify");
        if (res.ok) {
          const json = (await res.json()) as SpotifyData;
          setSpotifyData(json);
        }
      } catch (err) {
        console.error("Failed loading Spotify status:", err);
      }
    }

    loadSpotify();
    const interval = setInterval(loadSpotify, 10000);
    return () => clearInterval(interval);
  }, []);

  const getContributionColor = (level: number) => {
    switch (level) {
      case 1:
        return "bg-emerald-200 dark:bg-emerald-950 border-emerald-300/60 dark:border-emerald-800/40";
      case 2:
        return "bg-emerald-400 dark:bg-emerald-700 border-emerald-500/60 dark:border-emerald-600/40";
      case 3:
        return "bg-emerald-500 dark:bg-emerald-500 border-emerald-600/60 dark:border-emerald-400/40";
      case 4:
        return "bg-emerald-700 dark:bg-emerald-300 border-emerald-800/60 dark:border-emerald-200/40";
      default:
        return "bg-zinc-200/80 dark:bg-zinc-800/70 border-zinc-300/60 dark:border-zinc-700/40";
    }
  };

  const progressPercent =
    spotifyData.durationMs && spotifyData.progressMs
      ? Math.min(
          100,
          Math.round((spotifyData.progressMs / spotifyData.durationMs) * 100)
        )
      : 0;

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0">
      <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* ROW 1: TOP HEADER & GITHUB PROFILE BENTO CLUSTER (8 + 4 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          {/* Left Header Card */}
          <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="h-6 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-semibold uppercase tracking-widest text-foreground"
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      githubSource === "live"
                        ? "bg-emerald-500 animate-pulse"
                        : githubSource === "loading"
                        ? "bg-amber-400 animate-pulse"
                        : "bg-zinc-400"
                    }`}
                  />
                  {githubSource === "live"
                    ? "GITHUB API // LIVE"
                    : githubSource === "loading"
                    ? "SYNCING..."
                    : "CACHED // FALLBACK"}
                </Badge>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {`@${userData.login}`}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={loadGithub}
                disabled={isRefreshing}
                className="h-7 px-3 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider gap-1.5 transition-colors"
              >
                <HugeiconsIcon
                  icon={RefreshIcon}
                  className={`size-3 ${isRefreshing ? "animate-spin" : ""}`}
                />
                <span>{isRefreshing ? "Syncing" : "Refresh"}</span>
              </Button>
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-4xl sm:text-5xl xl:text-[52px] font-black tracking-tighter text-foreground leading-[0.98]">
                Developer Telemetry &amp; Activity.
              </h1>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
                Real-time GitHub repositories, contribution activity, language
                distribution for{" "}
                <strong className="text-foreground font-semibold">
                  {userData.login}
                </strong>
                , and live Spotify playback telemetry.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/70">
              <Button
                asChild
                className="h-9 px-5 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all"
              >
                <a
                  href={`https://github.com/${userData.login}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <HugeiconsIcon icon={GithubIcon} className="size-3.5" />
                  <span>Open GitHub</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                </a>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-9 px-4 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[11px] uppercase tracking-wider transition-colors"
              >
                <Link href="/projects">
                  <span>View Portfolio</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Right GitHub Profile Bento Card */}
          <Card className="lg:col-span-4 justify-between gap-4 p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none group">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {"PROFILE // GH"}
              </span>
              <div className="flex items-center gap-1.5 text-foreground">
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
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
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                  <path
                    d="M8 1v14M1 8h14M3.05 3.05l9.9 9.9M12.95 3.05l-9.9 9.9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="relative size-16 rounded-2xl overflow-hidden border border-border bg-muted shrink-0">
                <Image
                  src={userData.avatar_url}
                  alt={userData.name || userData.login}
                  fill
                  sizes="64px"
                  priority
                  className="object-cover grayscale-[25%] contrast-115 transition-all duration-500 group-hover:grayscale-0"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <h2 className="text-base font-extrabold tracking-tight text-foreground truncate">
                  {userData.name || userData.login}
                </h2>
                <span className="font-mono text-xs text-muted-foreground">
                  {`@${userData.login}`}
                </span>
                {userData.location && (
                  <span className="font-mono text-[10px] text-muted-foreground mt-1 truncate">
                    {userData.location}
                  </span>
                )}
              </div>
            </div>

            {userData.bio && (
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                {userData.bio}
              </p>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-border/70 font-mono text-[10px] text-muted-foreground">
              <span>{formatJoinDate(userData.created_at)}</span>
              <span>{userData.company || "UDINUS KEDIRI"}</span>
            </div>
          </Card>
        </div>

        {/* ROW 2: 4-COLUMN STATS BENTO STRIP */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
          {[
            {
              code: "01 // REPOS",
              value: userData.public_repos,
              sub: "Public repositories",
            },
            {
              code: "02 // FOLLOWERS",
              value: userData.followers,
              sub: "GitHub followers",
            },
            {
              code: "03 // FOLLOWING",
              value: userData.following,
              sub: "Developers followed",
            },
            {
              code: "04 // ACCOUNT AGE",
              value: formatAccountAge(userData.created_at),
              sub: formatJoinDate(userData.created_at),
            },
          ].map((stat) => (
            <Card
              key={stat.code}
              size="sm"
              className="justify-between gap-3 p-5 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none"
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {stat.code}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-3xl sm:text-4xl font-black tracking-tighter text-foreground leading-none">
                  {stat.value}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground mt-1">
                  {stat.sub}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* ROW 3: MAIN TELEMETRY BENTO GRID (8 + 4 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full items-start">
          {/* Left Column: Contribution Calendar + Public Repos (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-2.5 min-w-0">
            {/* GitHub Contribution Activity Matrix */}
            <Card className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {"01 // ACTIVITY"}
                  </span>
                  <h3 className="text-base font-extrabold tracking-tight text-foreground">
                    Contribution Matrix
                  </h3>
                </div>
                <Badge
                  variant="outline"
                  className="h-5 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400"
                >
                  {`${totalContributions} contributions / 1y`}
                </Badge>
              </div>

              {contributions.length > 0 ? (
                <div className="w-full overflow-x-auto pb-1 scrollbar-thin">
                  <div className="min-w-[680px] flex flex-col gap-1">
                    <div className="grid grid-flow-col grid-rows-7 gap-1 select-none">
                      {contributions.map((day, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          aria-label={`${day.count} contributions on ${day.date}`}
                          title={`${day.count} contributions on ${day.date}`}
                          className={`size-[10px] rounded-[2px] border transition-transform hover:scale-125 focus:scale-125 outline-none ${getContributionColor(
                            day.level
                          )}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center font-mono text-xs text-muted-foreground border border-dashed border-border rounded-2xl">
                  {githubSource === "loading" || isRefreshing
                    ? "Loading contribution matrix from GitHub..."
                    : "Contribution matrix temporarily unavailable. Click Refresh to retry."}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/60 font-mono text-[10px] text-muted-foreground">
                <span>
                  {hoveredDay
                    ? `${hoveredDay.count} contributions on ${hoveredDay.date}`
                    : "Hover any cell to inspect daily count"}
                </span>

                <div className="flex items-center gap-1.5 select-none">
                  <span>LESS</span>
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className={`size-2.5 rounded-[2px] border ${getContributionColor(
                        lvl
                      )}`}
                    />
                  ))}
                  <span>MORE</span>
                </div>
              </div>
            </Card>

            {/* Public Repositories Bento Grid */}
            <Card className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {"02 // CODEBASE"}
                  </span>
                  <h3 className="text-base font-extrabold tracking-tight text-foreground">
                    Public Repositories
                  </h3>
                  <Badge
                    variant="outline"
                    className="h-5 px-2 rounded-full border-border bg-muted/50 font-mono text-[9px] font-bold text-muted-foreground"
                  >
                    {`${repos.length} REPOS`}
                  </Badge>
                </div>

                <div className="flex items-center gap-1.5">
                  {repos.length > INITIAL_REPO_LIMIT && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAllRepos((prev) => !prev)}
                      className="h-7 px-3 rounded-full border-border bg-muted/40 hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                    >
                      {showAllRepos
                        ? "Show Less"
                        : `Show All (${repos.length})`}
                    </Button>
                  )}

                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-7 px-3 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider"
                  >
                    <a
                      href={`https://github.com/${userData.login}?tab=repositories`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>GitHub</span>
                      <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3" />
                    </a>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-2.5">
                {(showAllRepos ? repos : repos.slice(0, INITIAL_REPO_LIMIT)).map(
                  (repo, idx) => (
                    <a
                      key={repo.name}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block focus:outline-none"
                    >
                      <div className="h-full min-h-[138px] p-4 rounded-2xl border border-border/80 bg-muted/25 hover:bg-foreground hover:text-background hover:border-foreground transition-colors flex flex-col justify-between gap-3">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-muted-foreground group-hover:text-background/70">
                              {`REPO // ${String(idx + 1).padStart(2, "0")}`}
                            </span>
                            <HugeiconsIcon
                              icon={ArrowUpRight01Icon}
                              className="size-3.5 text-muted-foreground group-hover:text-background transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </div>
                          <h4 className="text-sm font-extrabold tracking-tight truncate">
                            {repo.name}
                          </h4>
                          <p className="text-xs text-muted-foreground group-hover:text-background/80 leading-relaxed line-clamp-2">
                            {repo.description || "No description provided."}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border/60 group-hover:border-background/20 font-mono text-[10px]">
                          <span className="flex items-center gap-1.5">
                            <span
                              className={`size-2 rounded-full ${
                                (repo.language &&
                                  REPO_LANGUAGE_COLORS[repo.language]) ||
                                "bg-zinc-500"
                              }`}
                            />
                            {repo.language || "Other"}
                          </span>
                          <span>
                            {repo.stargazers_count > 0
                              ? `★ ${repo.stargazers_count}`
                              : "OPEN SOURCE"}
                          </span>
                        </div>
                      </div>
                    </a>
                  )
                )}
              </div>

              {repos.length > INITIAL_REPO_LIMIT && (
                <div className="flex justify-center pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAllRepos((prev) => !prev)}
                    className="h-8 px-4 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {showAllRepos
                      ? "Tampilkan Lebih Sedikit"
                      : `Lihat Semua ${repos.length} Repositories`}
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column: Spotify Playback + Language Breakdown + Sync Wireframe (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-2.5 min-w-0">
            {/* SPOTIFY LISTENING STATUS BENTO CARD */}
            <Card className="relative overflow-hidden p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
              {/* Signature Holographic Strip when actively playing */}
              {spotifyData.isPlaying && (
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4]" />
              )}

              <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2">
                    {spotifyData.isPlaying && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    )}
                    <span
                      className={`relative inline-flex rounded-full size-2 ${
                        spotifyData.isPlaying
                          ? "bg-emerald-500"
                          : spotifyData.isRecentlyPlayed
                          ? "bg-amber-400"
                          : "bg-zinc-400"
                      }`}
                    />
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
                    {spotifyData.isPlaying
                      ? "SPOTIFY // PLAYING"
                      : spotifyData.isRecentlyPlayed
                      ? "SPOTIFY // RECENT"
                      : "SPOTIFY // OFFLINE"}
                  </span>
                </div>

                <Badge
                  variant="outline"
                  className="h-5 px-2 rounded-full border-border bg-muted/50 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
                >
                  {spotifyData.source === "spotify-api"
                    ? "OFFICIAL API"
                    : "LANYARD"}
                </Badge>
              </div>

              <div className="flex items-center gap-3.5">
                {spotifyData.albumArtUrl ? (
                  <div className="relative size-16 rounded-xl overflow-hidden border border-border shrink-0 bg-muted">
                    <Image
                      src={spotifyData.albumArtUrl}
                      alt={spotifyData.album || spotifyData.song}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="size-16 rounded-xl border border-border bg-muted/50 flex items-center justify-center font-mono text-xs font-bold text-muted-foreground shrink-0">
                    ♫
                  </div>
                )}

                <div className="flex flex-col min-w-0 flex-1">
                  <h3
                    className="text-sm font-extrabold tracking-tight text-foreground truncate"
                    title={spotifyData.song}
                  >
                    {spotifyData.song}
                  </h3>
                  <p
                    className="text-xs text-muted-foreground truncate mt-0.5"
                    title={spotifyData.artist}
                  >
                    {spotifyData.artist}
                  </p>
                  {spotifyData.album && (
                    <span className="font-mono text-[10px] text-muted-foreground/80 truncate mt-1">
                      {spotifyData.album}
                    </span>
                  )}
                </div>
              </div>

              {/* Live Playback Progress Bar (when using Spotify API) */}
              {spotifyData.isPlaying &&
                typeof spotifyData.durationMs === "number" &&
                spotifyData.durationMs > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden border border-border/40">
                      <div
                        className="h-full bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-mono text-[9px] text-muted-foreground">
                      <span>{formatDuration(spotifyData.progressMs || 0)}</span>
                      <span>{formatDuration(spotifyData.durationMs)}</span>
                    </div>
                  </div>
                )}

              <Separator className="bg-border/60" />

              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-muted-foreground">
                  {spotifyData.spotifyApiConfigured
                    ? "24/7 Cloud Sync Active"
                    : "Lanyard mode (set Spotify API for 24/7 mobile)"}
                </span>

                {spotifyData.songUrl && (
                  <Button
                    asChild
                    variant="outline"
                    size="xs"
                    className="rounded-full border-border hover:bg-foreground hover:text-background font-mono text-[9px] uppercase tracking-wider shrink-0"
                  >
                    <a
                      href={spotifyData.songUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open</span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-3"
                      />
                    </a>
                  </Button>
                )}
              </div>
            </Card>

            {/* DYNAMIC LANGUAGE BREAKDOWN BENTO CARD */}
            <Card className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {"03 // LANGUAGES"}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  BY REPOS
                </span>
              </div>

              <div className="flex flex-col gap-3.5">
                {languages.map((lang) => (
                  <div key={lang.name} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-2 text-foreground">
                        <span
                          className={`size-2.5 rounded-full ${lang.color}`}
                        />
                        {lang.name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {`${lang.count} repos · ${lang.percentage}%`}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden border border-border/40">
                      <div
                        className={`h-full ${lang.color} rounded-full`}
                        style={{ width: `${lang.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* WIREFRAME TELEMETRY CARD */}
            <Link href="/contact" className="group block focus:outline-none">
              <Card className="relative overflow-hidden p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4 transition-colors hover:border-foreground/50">
                <svg
                  viewBox="0 0 220 150"
                  className="pointer-events-none absolute -right-4 -bottom-4 w-48 h-32 text-foreground/15 dark:text-foreground/10 transition-transform duration-500 group-hover:scale-105"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="170"
                    cy="125"
                    r="32"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <circle
                    cx="170"
                    cy="125"
                    r="60"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <circle
                    cx="170"
                    cy="125"
                    r="90"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <line
                    x1="170"
                    y1="125"
                    x2="20"
                    y2="20"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <line
                    x1="170"
                    y1="125"
                    x2="70"
                    y2="0"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>

                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {"COLLAB // OPEN"}
                  </span>
                  <span className="size-8 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      className="size-4"
                    />
                  </span>
                </div>

                <div className="relative z-10 flex flex-col gap-1">
                  <h3 className="text-base font-black tracking-tight text-foreground">
                    Need a Laravel or Full-Stack dev?
                  </h3>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Send a message →
                  </span>
                </div>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
