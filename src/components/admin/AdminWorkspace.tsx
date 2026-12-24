"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowUpRight01Icon,
  Delete02Icon,
  Edit02Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import type { ManagedProject } from "@/lib/projects-db";
import type { AuthUser } from "@/lib/auth";
import { PROJECT_CATEGORIES } from "@/types/project";
import { cn } from "@/lib/utils";

interface AdminWorkspaceProps {
  initialProjects: ManagedProject[];
  user: AuthUser;
}

export function AdminWorkspace({ initialProjects, user }: AdminWorkspaceProps) {
  const [projects, setProjects] = useState<ManagedProject[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingProject, setEditingProject] = useState<ManagedProject | null>(
    null
  );
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const featuredCount = useMemo(
    () => projects.filter((p) => p.isFeatured).length,
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        (p.context || "").toLowerCase().includes(q) ||
        PROJECT_CATEGORIES[p.category].label.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [projects, searchQuery]);

  const refreshProjects = async () => {
    const res = await fetch("/api/admin/projects", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { projects?: ManagedProject[] };
      if (data.projects) setProjects(data.projects);
    }
  };

  const handleOpenCreate = () => {
    setEditingProject(null);
    setIsEditing(true);
  };

  const handleOpenEdit = (proj: ManagedProject) => {
    setEditingProject(proj);
    setIsEditing(true);
  };

  const handleDelete = async (slug: string) => {
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(slug)}`,
        {
          method: "DELETE",
        }
      );
      if (res.ok) {
        setConfirmDeleteSlug(null);
        await refreshProjects();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFeatured = async (proj: ManagedProject) => {
    await fetch(`/api/admin/projects/${encodeURIComponent(proj.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...proj,
        isFeatured: !proj.isFeatured,
      }),
    });
    await refreshProjects();
  };

  return (
    <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* TOP HEADER BENTO CLUSTER (8 + 4 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="h-6 px-2.5 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {"ADMIN // CONTROL CENTER"}
                </Badge>
                <span className="font-mono text-[11px] text-muted-foreground truncate">
                  {user.email}
                </span>
              </div>

              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {"TURSO // CMS"}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-foreground leading-[0.98]">
                Project Content Manager.
              </h1>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
                Tambah, edit, unggah cover gambar, dan atur project mana yang
                tampil di halaman Home dan Projects — semua tersimpan permanen di
                database Turso.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/70">
              <Button
                type="button"
                onClick={handleOpenCreate}
                className="h-10 px-6 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all cursor-pointer"
              >
                <HugeiconsIcon icon={Add01Icon} className="size-4" />
                <span>Tambah Project</span>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-10 px-4 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[11px] uppercase tracking-wider"
              >
                <Link href="/projects">
                  <span>Lihat Publik</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Right Wireframe Stats Card */}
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
              <line x1="170" y1="125" x2="60" y2="0" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {"DB // SUMMARY"}
              </span>
              <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                TURSO LIVE
              </span>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-5xl font-black tracking-tighter text-foreground leading-none">
                  {String(projects.length).padStart(2, "0")}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mt-2">
                  TOTAL PROJECTS
                </span>
              </div>
              <div className="flex flex-col items-end font-mono text-[10px] text-muted-foreground gap-1">
                <span>{`${featuredCount} FEATURED`}</span>
                <span>{`${projects.length - featuredCount} STANDARD`}</span>
              </div>
            </div>

            <div className="relative z-10 pt-2 border-t border-border/70 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span>{`ADMIN: ${user.name.split(" ")[0].toUpperCase()}`}</span>
              <span>ap-northeast-1</span>
            </div>
          </Card>
        </div>

        {/* MAIN WORKSPACE: EITHER EDITOR OR PROJECT LIST */}
        {isEditing ? (
          <ProjectEditor
            project={editingProject}
            defaultSortOrder={projects.length + 1}
            onCancel={() => {
              setIsEditing(false);
              setEditingProject(null);
            }}
            onSaved={async () => {
              await refreshProjects();
              setIsEditing(false);
              setEditingProject(null);
            }}
          />
        ) : (
          <Card className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
            {/* List Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {"01 // CATALOG"}
                </span>
                <h2 className="text-lg font-black tracking-tight text-foreground">
                  Daftar Project di Turso
                </h2>
              </div>

              <div className="relative w-full sm:w-64">
                <HugeiconsIcon
                  icon={Search01Icon}
                  className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul, slug, atau tag..."
                  className="w-full h-9 pl-8 pr-3 rounded-full border border-border bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground/60"
                />
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center gap-3 border border-dashed border-border rounded-2xl">
                <span className="font-mono text-xs text-muted-foreground">
                  Belum ada project yang cocok.
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleOpenCreate}
                  className="rounded-full bg-foreground text-background font-mono text-xs uppercase cursor-pointer"
                >
                  + Tambah Project Pertama
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {filteredProjects.map((proj, idx) => (
                  <div
                    key={proj.slug}
                    className="p-3.5 sm:p-4 rounded-2xl border border-border/80 bg-muted/20 hover:border-foreground/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    {/* Thumbnail + Details */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-20 h-14 rounded-xl overflow-hidden border border-border bg-muted shrink-0">
                        <Image
                          src={proj.imageUrl}
                          alt={proj.title}
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-muted-foreground">
                            {`#${String(proj.sortOrder || idx + 1).padStart(2, "0")}`}
                          </span>
                          <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-foreground truncate">
                            {proj.title}
                          </h3>
                          <Badge
                            variant="outline"
                            className={cn(
                              "h-5 px-2 rounded-full font-mono text-[9px] font-bold uppercase",
                              PROJECT_CATEGORIES[proj.category].badgeClass
                            )}
                          >
                            {PROJECT_CATEGORIES[proj.category].shortLabel}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="h-5 px-2 rounded-full border-border bg-background font-mono text-[9px] uppercase"
                          >
                            {proj.status}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="h-5 px-2 rounded-full border-border bg-muted/60 font-mono text-[9px] uppercase text-muted-foreground"
                          >
                            {`${proj.images.length} IMG`}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
                          <span className="truncate">{proj.role}</span>
                          {proj.context && (
                            <>
                              <span>•</span>
                              <span className="truncate text-foreground/80">
                                {proj.context}
                              </span>
                            </>
                          )}
                          <span>•</span>
                          <span className="truncate">{`/projects/${proj.slug}`}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => handleToggleFeatured(proj)}
                        className={`rounded-full font-mono text-[9px] uppercase cursor-pointer ${
                          proj.isFeatured
                            ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background"
                            : "border-border text-muted-foreground"
                        }`}
                      >
                        {proj.isFeatured ? "★ Featured" : "Standard"}
                      </Button>

                      <Button
                        asChild
                        variant="outline"
                        size="icon-sm"
                        className="rounded-full border-border"
                      >
                        <Link
                          href={`/projects/${proj.slug}`}
                          title="Lihat halaman publik"
                          aria-label={`View ${proj.title}`}
                        >
                          <HugeiconsIcon
                            icon={ArrowUpRight01Icon}
                            className="size-3.5"
                          />
                        </Link>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEdit(proj)}
                        className="h-8 px-3 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase cursor-pointer"
                      >
                        <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                        <span>Edit</span>
                      </Button>

                      {confirmDeleteSlug === proj.slug ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isDeleting}
                            onClick={() => handleDelete(proj.slug)}
                            className="h-8 px-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-mono text-[10px] font-bold uppercase cursor-pointer"
                          >
                            {isDeleting ? "..." : "Ya, Hapus"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirmDeleteSlug(null)}
                            className="h-8 px-2.5 rounded-full font-mono text-[10px] uppercase cursor-pointer"
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          onClick={() => setConfirmDeleteSlug(proj.slug)}
                          title="Hapus project"
                          aria-label={`Delete ${proj.title}`}
                          className="rounded-full border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                        >
                          <HugeiconsIcon
                            icon={Delete02Icon}
                            className="size-3.5"
                          />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
    </div>
  );
}
