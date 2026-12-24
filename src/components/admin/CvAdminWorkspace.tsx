"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Delete02Icon,
  Download04Icon,
  Pdf01Icon,
  Tick02Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CvDocumentMeta } from "@/lib/cv-db";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface CvAdminWorkspaceProps {
  initialDocuments: CvDocumentMeta[];
  user: AuthUser;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatDate(iso: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CvAdminWorkspace({
  initialDocuments,
  user,
}: CvAdminWorkspaceProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] =
    useState<CvDocumentMeta[]>(initialDocuments);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeCv = useMemo(
    () => documents.find((d) => d.isActive) ?? null,
    [documents]
  );

  const totalDownloads = useMemo(
    () => documents.reduce((sum, d) => sum + d.downloadCount, 0),
    [documents]
  );

  const refreshDocuments = async () => {
    const res = await fetch("/api/admin/cv", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { documents?: CvDocumentMeta[] };
      if (data.documents) setDocuments(data.documents);
    }
    router.refresh();
  };

  const handlePickFile = (file: File | null) => {
    setErrorMsg("");
    setSuccessMsg("");
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrorMsg("Format file harus PDF (.pdf).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Ukuran file PDF maksimal 5 MB.");
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      const cleanName = file.name
        .replace(/\.pdf$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
      setTitle(cleanName || "CV Teuku Aryansyah Pratama");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handlePickFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!selectedFile) {
      setErrorMsg("Pilih atau drop file PDF CV terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", title.trim());
      formData.append("notes", notes.trim());
      formData.append("setActive", "true");

      const res = await fetch("/api/admin/cv", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        ok?: boolean;
        filename?: string;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengunggah file CV.");
        return;
      }

      setSelectedFile(null);
      setTitle("");
      setNotes("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccessMsg(
        `CV "${data.filename}" berhasil disimpan ke Turso dan langsung aktif untuk diunduh publik!`
      );
      await refreshDocuments();
    } catch {
      setErrorMsg("Gagal terhubung ke server saat mengunggah CV.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSetActive = async (id: string) => {
    setBusyId(id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/cv/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      });
      if (res.ok) {
        await refreshDocuments();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/cv/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConfirmDeleteId(null);
        await refreshDocuments();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* TOP HEADER CLUSTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
        <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="h-6 px-2.5 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
              >
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {"ADMIN // RESUME & CV"}
              </Badge>
              <span className="font-mono text-[11px] text-muted-foreground truncate">
                {user.email}
              </span>
            </div>

            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {"TURSO // PDF"}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-foreground leading-[0.98]">
              Dynamic CV Manager.
            </h1>
            <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
              Drop file CV PDF terbaru kamu kapan saja ke database Turso. CV
              yang berstatus <strong>Active</strong> otomatis muncul sebagai
              tombol <strong>Download CV</strong> di halaman publik (Hero &amp;
              Sidebar) tanpa perlu deploy ulang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/70">
            {activeCv ? (
              <>
                <Button
                  asChild
                  className="h-10 px-6 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all"
                >
                  <a href="/api/cv" target="_blank" rel="noopener noreferrer">
                    <HugeiconsIcon icon={Pdf01Icon} className="size-4" />
                    <span>Preview CV Aktif</span>
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      className="size-3.5"
                    />
                  </a>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="h-10 px-4 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[11px] uppercase tracking-wider"
                >
                  <a href="/api/cv?download=1">
                    <HugeiconsIcon icon={Download04Icon} className="size-3.5" />
                    <span>Test Download Publik</span>
                  </a>
                </Button>
              </>
            ) : (
              <span className="font-mono text-xs text-muted-foreground">
                Belum ada CV aktif — upload file PDF di bawah untuk mengaktifkan
                tombol Download CV di publik.
              </span>
            )}
          </div>
        </Card>

        {/* Right Wireframe Summary Card */}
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
              {"CV // STATS"}
            </span>
            <span
              className={cn(
                "font-mono text-[10px] font-bold",
                activeCv
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              )}
            >
              {activeCv ? "PUBLIC LIVE" : "NOT SET"}
            </span>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-5xl font-black tracking-tighter text-foreground leading-none">
                {String(totalDownloads).padStart(2, "0")}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mt-2">
                TOTAL DOWNLOADS
              </span>
            </div>
            <div className="flex flex-col items-end font-mono text-[10px] text-muted-foreground gap-1">
              <span>{`${documents.length} VERSIONS`}</span>
              <span>{activeCv ? formatBytes(activeCv.sizeBytes) : "0 KB"}</span>
            </div>
          </div>

          <div className="relative z-10 pt-2 border-t border-border/70 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
            <span className="truncate">
              {activeCv ? activeCv.filename : "Belum ada file"}
            </span>
            <span>MAX 5MB</span>
          </div>
        </Card>
      </div>

      {/* UPLOAD DROPZONE CARD */}
      <Card className="p-5 sm:p-7 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-5">
        <div className="flex items-center justify-between border-b border-border/70 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {"01 // UPLOAD"}
            </span>
            <h2 className="text-lg font-black tracking-tight text-foreground">
              Drop / Unggah Versi CV Baru
            </h2>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            FORMAT: .PDF (MAKS 5 MB)
          </span>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm font-medium text-rose-600 dark:text-rose-400">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <HugeiconsIcon icon={Tick02Icon} className="size-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleUploadSubmit} className="flex flex-col gap-4">
          {/* Drag-and-Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={cn(
              "p-6 sm:p-8 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer",
              isDragging
                ? "border-foreground bg-muted/60 scale-[0.995]"
                : selectedFile
                ? "border-emerald-500/50 bg-emerald-500/5"
                : "border-border bg-muted/20 hover:border-foreground/50 hover:bg-muted/35"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => handlePickFile(e.target.files?.[0] ?? null)}
              className="sr-only"
            />

            <span className="size-12 rounded-2xl border border-border bg-background flex items-center justify-center text-foreground shadow-xs">
              <HugeiconsIcon
                icon={selectedFile ? Pdf01Icon : Upload04Icon}
                className="size-6"
              />
            </span>

            {selectedFile ? (
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-extrabold text-foreground">
                  {selectedFile.name}
                </span>
                <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                  {`${formatBytes(selectedFile.size)} · Siap diunggah ke Turso (klik untuk ganti file)`}
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-extrabold text-foreground">
                  Tarik &amp; lepas file CV (.pdf) ke sini, atau klik untuk
                  memilih
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Otomatis disimpan ke Turso dan langsung menggantikan CV aktif
                  di publik
                </span>
              </div>
            )}
          </div>

          {/* Label & Notes Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cv-title"
                className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
              >
                Label / Versi CV
              </label>
              <input
                id="cv-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: CV Full-Stack 2026 (EN)"
                className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cv-notes"
                className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
              >
                Catatan Perubahan (Opsional)
              </label>
              <input
                id="cv-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Tambah proyek magang & pengalaman terbaru"
                className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="submit"
              disabled={isUploading || !selectedFile}
              className="h-11 px-7 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-sm tracking-tight hover:brightness-105 transition-all cursor-pointer disabled:opacity-50"
            >
              <HugeiconsIcon icon={Upload04Icon} className="size-4" />
              <span>
                {isUploading
                  ? "Mengunggah ke Turso..."
                  : "Simpan & Aktifkan CV"}
              </span>
            </Button>

            {selectedFile && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="h-11 px-5 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-xs uppercase cursor-pointer"
              >
                Batal Pilih
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* VERSION HISTORY LIST */}
      <Card className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
        <div className="flex items-center justify-between border-b border-border/70 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {"02 // VERSIONS"}
            </span>
            <h2 className="text-lg font-black tracking-tight text-foreground">
              Riwayat File CV di Turso
            </h2>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            {`${documents.length} FILE`}
          </span>
        </div>

        {documents.length === 0 ? (
          <div className="py-10 text-center font-mono text-xs text-muted-foreground border border-dashed border-border rounded-2xl">
            Belum ada file CV tersimpan. Unggah PDF pertama kamu di atas.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className={cn(
                  "p-4 rounded-2xl border transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4",
                  doc.isActive
                    ? "border-emerald-500/45 bg-emerald-500/5"
                    : "border-border/80 bg-muted/20"
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span
                    className={cn(
                      "size-11 rounded-xl border flex items-center justify-center shrink-0",
                      doc.isActive
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                        : "border-border bg-background text-muted-foreground"
                    )}
                  >
                    <HugeiconsIcon icon={Pdf01Icon} className="size-5" />
                  </span>

                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-foreground truncate">
                        {doc.title}
                      </h3>
                      {doc.isActive ? (
                        <Badge
                          variant="outline"
                          className="h-5 px-2.5 rounded-full border-emerald-500/40 bg-emerald-500/15 font-mono text-[9px] font-bold uppercase text-emerald-700 dark:text-emerald-400"
                        >
                          ★ ACTIVE PUBLIC
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="h-5 px-2 rounded-full border-border bg-background font-mono text-[9px] uppercase text-muted-foreground"
                        >
                          ARCHIVE
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
                      <span className="truncate">{doc.filename}</span>
                      <span>•</span>
                      <span>{formatBytes(doc.sizeBytes)}</span>
                      <span>•</span>
                      <span>{`${doc.downloadCount} downloads`}</span>
                      <span>•</span>
                      <span>{formatDate(doc.createdAt)}</span>
                    </div>

                    {doc.notes && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {doc.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {!doc.isActive && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === doc.id}
                      onClick={() => handleSetActive(doc.id)}
                      className="h-8 px-3 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase cursor-pointer"
                    >
                      Set Active
                    </Button>
                  )}

                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase"
                  >
                    <a
                      href={`/api/admin/cv/${encodeURIComponent(doc.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Preview</span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-3"
                      />
                    </a>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="icon-sm"
                    className="rounded-full border-border"
                  >
                    <a
                      href={`/api/admin/cv/${encodeURIComponent(doc.id)}?download=1`}
                      title="Download versi ini"
                      aria-label={`Download ${doc.filename}`}
                    >
                      <HugeiconsIcon
                        icon={Download04Icon}
                        className="size-3.5"
                      />
                    </a>
                  </Button>

                  {confirmDeleteId === doc.id ? (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyId === doc.id}
                        onClick={() => handleDelete(doc.id)}
                        className="h-8 px-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-mono text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Ya, Hapus
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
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
                      onClick={() => setConfirmDeleteId(doc.id)}
                      title="Hapus CV"
                      aria-label={`Delete ${doc.title}`}
                      className="rounded-full border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
