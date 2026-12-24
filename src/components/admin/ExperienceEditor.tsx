"use client";

import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ManagedExperience } from "@/lib/experiences-db";

interface ExperienceEditorProps {
  experience: ManagedExperience | null;
  defaultSortOrder: number;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}

export function ExperienceEditor({
  experience,
  defaultSortOrder,
  onCancel,
  onSaved,
}: ExperienceEditorProps) {
  const isEdit = Boolean(experience);

  const [role, setRole] = useState(experience?.role || "");
  const [organization, setOrganization] = useState(
    experience?.organization || ""
  );
  const [period, setPeriod] = useState(experience?.period || "");
  const [description, setDescription] = useState(experience?.description || "");
  const [pointsInput, setPointsInput] = useState(
    experience?.points ? experience.points.join("\n") : ""
  );
  const [sortOrder, setSortOrder] = useState(
    experience?.sortOrder ?? defaultSortOrder
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!role.trim() || !organization.trim() || !period.trim()) {
      setErrorMsg(
        "Mohon lengkapi kolom wajib: Role / Jabatan, Organisasi / Perusahaan, dan Periode."
      );
      return;
    }

    const points = pointsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    setIsSaving(true);
    try {
      const endpoint = isEdit
        ? `/api/admin/experiences/${encodeURIComponent(experience!.id)}`
        : "/api/admin/experiences";

      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: role.trim(),
          organization: organization.trim(),
          period: period.trim(),
          description: description.trim(),
          points,
          sortOrder: Number(sortOrder) || 0,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan data experience.");
        return;
      }

      await onSaved();
    } catch {
      setErrorMsg("Koneksi gagal saat menyimpan experience.");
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
            {isEdit ? "EDIT // EXPERIENCE" : "CREATE // NEW EXPERIENCE"}
          </span>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
            {isEdit ? `Edit: ${experience?.role}` : "Tambah Work & Leadership"}
          </h2>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="h-9 px-4 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer"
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
        {/* 1. Role & Organization */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="exp-role"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Role / Jabatan *
            </label>
            <input
              id="exp-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Contoh: Ketua Umum / Backend Intern"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="exp-org"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Organisasi / Perusahaan *
            </label>
            <input
              id="exp-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Contoh: Biro TI UDINUS Kediri / PT XYZ"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>
        </div>

        {/* 2. Period & Sort Order */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="exp-period"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Periode *
            </label>
            <input
              id="exp-period"
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="Contoh: 2025 - 2026 atau Jan 2025 - Sekarang"
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 font-mono text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="exp-order"
              className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Urutan Tampil (Angka kecil di paling atas)
            </label>
            <input
              id="exp-order"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-xl border border-border bg-muted/25 font-mono text-sm text-foreground outline-none focus:bg-background focus:border-foreground"
            />
          </div>
        </div>

        {/* 3. Short Description */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="exp-desc"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            Ringkasan Peran (Opsional)
          </label>
          <textarea
            id="exp-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan tanggung jawab atau fokus utama kamu pada posisi ini..."
            className="w-full p-4 rounded-xl border border-border bg-muted/25 text-sm text-foreground outline-none resize-y focus:bg-background focus:border-foreground"
          />
        </div>

        {/* 4. Bullet Points */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="exp-points"
            className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            Poin Pencapaian / Tugas Utama (1 poin per baris)
          </label>
          <textarea
            id="exp-points"
            rows={4}
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            placeholder={
              "Memimpin divisi riset teknologi & publikasi\nMembangun sistem web internal dengan Laravel & PostgreSQL\nMeningkatkan kecepatan rilis aplikasi hingga 40%"
            }
            className="w-full p-4 rounded-xl border border-border bg-muted/25 font-mono text-xs text-foreground outline-none resize-y focus:bg-background focus:border-foreground leading-relaxed"
          />
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/70">
          <Button
            type="submit"
            disabled={isSaving}
            className="h-11 px-7 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-sm tracking-tight hover:brightness-105 transition-all cursor-pointer"
          >
            <span>
              {isSaving
                ? "Menyimpan ke Turso..."
                : isEdit
                ? "Update Experience"
                : "Simpan Experience"}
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
