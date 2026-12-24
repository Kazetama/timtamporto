"use client";

import React, { useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ManagedProject } from "@/lib/projects-db";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_ORDER,
  type ProjectCategory,
} from "@/types/project";
import { cn } from "@/lib/utils";

const PRESET_IMAGES = [
  { label: "Porto v2", url: "/images/timtam_porto.webp" },
  { label: "UDINUS", url: "/images/udinus_portal.webp" },
  { label: "SupaChat", url: "/images/supachat.webp" },
  { label: "DevOps", url: "/images/devops_infra.webp" },
  { label: "Profile", url: "/images/profile.webp" },
];

interface ProjectEditorProps {
  project: ManagedProject | null;
  defaultSortOrder: number;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function compressImageToWebP(file: File): Promise<File> {
  if (file.type === "image/gif") return file;

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              resolve(file);
              return;
            }
            const cleanBase = file.name.replace(/\.[^.]+$/, "") || "cover";
            resolve(
              new File([blob], `${cleanBase}.webp`, { type: "image/webp" })
            );
          },
          "image/webp",
          0.84
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function ProjectEditor({
  project,
  defaultSortOrder,
  onCancel,
  onSaved,
}: ProjectEditorProps) {
  const isEdit = Boolean(project);

  const initialGallery =
    project?.images && project.images.length > 0
      ? project.images
      : [project?.imageUrl || "/images/timtam_porto.webp"];

  const [title, setTitle] = useState(project?.title || "");
  const [slug, setSlug] = useState(project?.slug || "");
  const [category, setCategory] = useState<ProjectCategory>(
    project?.category || "work"
  );
  const [context, setContext] = useState(project?.context || "");
  const [role, setRole] = useState(project?.role || "");
  const [status, setStatus] = useState<"completed" | "in-progress" | "archived">(
    project?.status || "completed"
  );
  const [images, setImages] = useState<string[]>(initialGallery);
  const [imageUrl, setImageUrl] = useState<string>(
    project?.imageUrl || initialGallery[0]
  );
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [description, setDescription] = useState(project?.description || "");
  const [longDescription, setLongDescription] = useState(
    project?.longDescription || ""
  );
  const [tagsInput, setTagsInput] = useState(
    project?.tags ? project.tags.join(", ") : ""
  );
  const [featuresInput, setFeaturesInput] = useState(
    project?.features ? project.features.join("\n") : ""
  );
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl || "");
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl || "");
  const [challenges, setChallenges] = useState(project?.challenges || "");
  const [solutions, setSolutions] = useState(project?.solutions || "");
  const [sortOrder, setSortOrder] = useState(
    project?.sortOrder ?? defaultSortOrder
  );
  const [isFeatured, setIsFeatured] = useState(project?.isFeatured ?? true);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadHint, setUploadHint] = useState("");

  const parsedTags = tagsInput
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit) {
      setSlug(slugify(val));
    }
  };

  const addImageUrlToGallery = (url: string, makeCover = false) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    if (makeCover || !imageUrl) {
      setImageUrl(trimmed);
    }
  };

  const handleMultiFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setErrorMsg("");
    setUploadHint("");
    setIsUploading(true);

    const uploadedUrls: string[] = [];
    let totalBytes = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        setUploadProgress(`Mengunggah ${i + 1}/${files.length}...`);
        const processedFile = await compressImageToWebP(files[i]);
        const formData = new FormData();
        formData.append("file", processedFile);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        const data = (await res.json()) as {
          url?: string;
          sizeBytes?: number;
          error?: string;
        };

        if (!res.ok || !data.url) {
          setErrorMsg(
            data.error || `Gagal mengunggah file "${files[i].name}".`
          );
          break;
        }

        uploadedUrls.push(data.url);
        totalBytes += data.sizeBytes || 0;
      }

      if (uploadedUrls.length > 0) {
        setImages((prev) => {
          const merged = [...prev];
          for (const url of uploadedUrls) {
            if (!merged.includes(url)) merged.push(url);
          }
          return merged;
        });

        if (!imageUrl || (!isEdit && images.length === 1 && images[0] === "/images/timtam_porto.webp")) {
          setImageUrl(uploadedUrls[0]);
        }

        const kb = Math.round(totalBytes / 1024);
        setUploadHint(`${uploadedUrls.length} gambar diunggah ke Turso (${kb} KB)`);
      }
    } catch {
      setErrorMsg("Gagal mengunggah gambar ke server.");
    } finally {
      setIsUploading(false);
      setUploadProgress("");
      e.target.value = "";
    }
  };

  const handleAddCustomUrl = () => {
    const trimmed = customUrlInput.trim();
    if (!trimmed) return;
    addImageUrlToGallery(trimmed);
    setCustomUrlInput("");
  };

  const handleRemoveImage = (targetUrl: string) => {
    setImages((prev) => {
      const next = prev.filter((u) => u !== targetUrl);
      if (targetUrl === imageUrl) {
        setImageUrl(next[0] || "");
      }
      return next;
    });
  };

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanSlug = slugify(slug || title);
    const activeCover = imageUrl.trim() || images[0] || "";
    const finalImages = images.length > 0 ? images : activeCover ? [activeCover] : [];

    if (
      !title.trim() ||
      !cleanSlug ||
      !role.trim() ||
      !description.trim() ||
      !longDescription.trim() ||
      !activeCover
    ) {
      setErrorMsg(
        "Mohon lengkapi kolom wajib: Judul, Slug, Role, minimal 1 Gambar, Deskripsi Singkat, dan Overview."
      );
      return;
    }

    const features = featuresInput
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    setIsSaving(true);
    try {
      const endpoint = isEdit
        ? `/api/admin/projects/${encodeURIComponent(project!.slug)}`
        : "/api/admin/projects";

      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: cleanSlug,
          category,
          context: context.trim(),
          role: role.trim(),
          status,
          imageUrl: activeCover,
          images: finalImages,
          description: description.trim(),
          longDescription: longDescription.trim(),
          tags: parsedTags,
          features,
          githubUrl: githubUrl.trim() || undefined,
          liveUrl: liveUrl.trim() || undefined,
          challenges: challenges.trim(),
          solutions: solutions.trim(),
          sortOrder: Number(sortOrder) || 0,
          isFeatured,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan data project.");
        return;
      }

      await onSaved();
    } catch {
      setErrorMsg("Koneksi gagal saat menyimpan project.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="p-5 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-6 animate-in fade-in duration-300">
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {isEdit ? `EDIT // ${project?.slug}` : "CREATE // NEW PROJECT"}
          </span>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
            {isEdit ? `Edit: ${project?.title}` : "Tambah Project Baru"}
          </h2>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="h-9 px-4 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-[11px] font-bold uppercase tracking-wider"
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3.5" />
          <span>Kembali</span>
        </Button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm font-medium text-rose-600 dark:text-rose-400">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* 1. MULTI-IMAGE GALLERY MANAGER */}
        <div className="flex flex-col gap-4 p-4 sm:p-5 rounded-2xl border border-border/80 bg-muted/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
                {`GALERI GAMBAR (${images.length})`}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                Bisa upload banyak gambar sekaligus
              </span>
            </div>
            {uploadHint && (
              <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                {uploadHint}
              </span>
            )}
          </div>

          {/* Multi-upload + Add URL + Presets */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <label className="lg:col-span-5 flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-dashed border-border bg-background hover:border-foreground/60 transition-colors cursor-pointer text-xs font-bold text-foreground">
              <HugeiconsIcon icon={Upload04Icon} className="size-4 shrink-0" />
              <span className="truncate">
                {isUploading
                  ? uploadProgress || "Mengunggah..."
                  : "Upload Banyak Gambar (.png/.jpg/.webp)"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleMultiFileUpload}
                disabled={isUploading}
                className="sr-only"
              />
            </label>

            <div className="lg:col-span-7 flex gap-2">
              <input
                type="text"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomUrl();
                  }
                }}
                placeholder="Atau paste URL gambar (https://... atau /images/...)"
                className="flex-1 h-11 px-3.5 rounded-xl border border-border bg-background text-xs font-mono text-foreground outline-none focus:border-foreground"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddCustomUrl}
                className="h-11 px-4 rounded-xl border-border bg-background hover:bg-foreground hover:text-background font-mono text-[11px] font-bold uppercase shrink-0 cursor-pointer"
              >
                <HugeiconsIcon icon={Add01Icon} className="size-3.5" />
                <span>Tambah</span>
              </Button>
            </div>
          </div>

          {/* Preset quick buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mr-1">
              Asset bawaan:
            </span>
            {PRESET_IMAGES.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => addImageUrlToGallery(preset.url)}
                className={cn(
                  "px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase border transition-colors cursor-pointer",
                  images.includes(preset.url)
                    ? "bg-foreground text-background border-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                {`+ ${preset.label}`}
              </button>
            ))}
          </div>

          {/* Gallery Thumbnails Grid */}
          {images.length === 0 ? (
            <div className="py-8 rounded-xl border border-dashed border-border text-center font-mono text-xs text-muted-foreground">
              Belum ada gambar. Upload file atau tambahkan URL gambar di atas.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {images.map((url, idx) => {
                const isCover = url === imageUrl;
                return (
                  <div
                    key={`${url}-${idx}`}
                    className={cn(
                      "rounded-xl border bg-background overflow-hidden flex flex-col justify-between transition-all",
                      isCover
                        ? "border-foreground ring-1 ring-foreground"
                        : "border-border/80"
                    )}
                  >
                    <div className="relative w-full h-32 bg-muted">
                      <Image
                        src={url}
                        alt={`Gallery ${idx + 1}`}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "h-5 px-2 rounded-full font-mono text-[9px] font-bold uppercase backdrop-blur-md",
                            isCover
                              ? "bg-foreground text-background border-foreground"
                              : "bg-black/65 text-white border-white/20"
                          )}
                        >
                          {isCover ? "★ COVER" : `#0${idx + 1}`}
                        </Badge>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(url)}
                        title="Hapus gambar ini"
                        aria-label={`Remove image ${idx + 1}`}
                        className="absolute top-2 right-2 size-6 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
                      </button>
                    </div>

                    <div className="p-2 flex items-center justify-between gap-1 border-t border-border/60">
                      <button
                        type="button"
                        onClick={() => setImageUrl(url)}
                        disabled={isCover}
                        className={cn(
                          "px-2.5 py-1 rounded-lg font-mono text-[9px] font-bold uppercase tracking-wider transition-colors",
                          isCover
                            ? "text-emerald-600 dark:text-emerald-400 cursor-default"
                            : "bg-muted hover:bg-foreground hover:text-background text-foreground cursor-pointer"
                        )}
                      >
                        {isCover ? "Cover Utama" : "Set Cover"}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveImage(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move left"
                          className="size-6 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        >
                          <HugeiconsIcon
                            icon={ArrowLeft02Icon}
                            className="size-3"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveImage(idx, 1)}
                          disabled={idx === images.length - 1}
                          aria-label="Move right"
                          className="size-6 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        >
                          <HugeiconsIcon
                            icon={ArrowRight02Icon}
                            className="size-3"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Title & Slug */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-title"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Judul Project *
            </label>
            <input
              id="prj-title"
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Contoh: Sistem Akademik Laravel"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-slug"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Slug URL *
            </label>
            <input
              id="prj-slug"
              type="text"
              value={slug}
              disabled={isEdit}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="sistem-akademik-laravel"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 font-mono text-sm text-foreground outline-none focus:bg-background focus:border-foreground disabled:opacity-60"
            />
          </div>
        </div>

        {/* 2.5 Category & Optional Context */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-category"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Kategori Project *
            </label>
            <select
              id="prj-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              className="w-full h-11 px-3.5 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            >
              {PROJECT_CATEGORY_ORDER.map((catId) => {
                const cat = PROJECT_CATEGORIES[catId];
                return (
                  <option key={cat.id} value={cat.id}>
                    {`${cat.label} — ${cat.description}`}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-context"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Context / Sumber (Opsional)
            </label>
            <input
              id="prj-context"
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder={
                category === "academic"
                  ? "Contoh: Mata Kuliah Pemrograman Web · Sem 4"
                  : category === "work"
                  ? "Contoh: Klien UMKM Kediri / Magang PT XYZ"
                  : "Contoh: Open Source / Side Project"
              }
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>
        </div>

        {/* 3. Role, Status, Sort Order, Featured */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="prj-role"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Peran / Role *
            </label>
            <input
              id="prj-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Lead Laravel Developer"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-status"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Status
            </label>
            <select
              id="prj-status"
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value as "completed" | "in-progress" | "archived"
                )
              }
              className="w-full h-11 px-3.5 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            >
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-order"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Urutan Tampil
            </label>
            <input
              id="prj-order"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 font-mono text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5 justify-end">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Tampil di Home
            </span>
            <button
              type="button"
              onClick={() => setIsFeatured((v) => !v)}
              className={cn(
                "h-11 px-4 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer",
                isFeatured
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted/25 text-muted-foreground border-border hover:text-foreground"
              )}
            >
              {isFeatured ? "★ Featured: ON" : "Featured: OFF"}
            </button>
          </div>
        </div>

        {/* 4. Short Description & Long Description */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="prj-desc"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            Deskripsi Singkat (Untuk Card) *
          </label>
          <input
            id="prj-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ringkasan pendek 1–2 kalimat tentang project ini..."
            className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="prj-long-desc"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            Project Overview (Deskripsi Lengkap Halaman Detail) *
          </label>
          <textarea
            id="prj-long-desc"
            rows={4}
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            placeholder="Ceritakan arsitektur, tujuan, dan dampak project..."
            className="w-full p-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none resize-y focus:bg-background focus:border-foreground"
          />
        </div>

        {/* 5. Tags & Features */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="prj-tags"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Tech Stack (Pisahkan dengan koma)
            </label>
            <input
              id="prj-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Laravel, PostgreSQL, Tailwind CSS, Docker"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
            {parsedTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {parsedTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="h-5 px-2 rounded-full border-border bg-muted/50 font-mono text-[9px] uppercase"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-features"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Key Features (1 fitur per baris)
            </label>
            <textarea
              id="prj-features"
              rows={3}
              value={featuresInput}
              onChange={(e) => setFeaturesInput(e.target.value)}
              placeholder={"Autentikasi & RBAC\nDashboard Analitik Real-Time\nEkspor PDF & Excel"}
              className="w-full p-3.5 rounded-xl border border-border bg-muted/25 font-mono text-xs text-foreground outline-none resize-y focus:bg-background focus:border-foreground"
            />
          </div>
        </div>

        {/* 6. Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-github"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              GitHub Repository URL
            </label>
            <input
              id="prj-github"
              type="text"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/Kazetama/..."
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 font-mono text-xs text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-live"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Live Demo URL
            </label>
            <input
              id="prj-live"
              type="text"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 font-mono text-xs text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>
        </div>

        {/* 7. Challenges & Solutions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-challenges"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Tantangan (Challenges)
            </label>
            <textarea
              id="prj-challenges"
              rows={3}
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              placeholder="Kendala teknis terbesar saat membangun project..."
              className="w-full p-3.5 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none resize-y focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prj-solutions"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Solusi (Solutions)
            </label>
            <textarea
              id="prj-solutions"
              rows={3}
              value={solutions}
              onChange={(e) => setSolutions(e.target.value)}
              placeholder="Cara mengatasi kendala tersebut..."
              className="w-full p-3.5 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none resize-y focus:bg-background focus:border-foreground"
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/70">
          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="h-11 px-7 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-sm tracking-tight hover:brightness-105 transition-all cursor-pointer"
          >
            <span>
              {isSaving
                ? "Menyimpan ke Turso..."
                : isEdit
                ? "Update Project"
                : "Simpan Project Baru"}
            </span>
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="h-11 px-5 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-xs uppercase cursor-pointer"
          >
            Batal
          </Button>
        </div>
      </form>
    </Card>
  );
}
