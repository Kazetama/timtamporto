"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ProjectGalleryProps {
  title: string;
  slug: string;
  caseNumber: string;
  images: string[];
}

export function ProjectGallery({
  title,
  slug,
  caseNumber,
  images,
}: ProjectGalleryProps) {
  const safeImages = images.length > 0 ? images : ["/images/timtam_porto.webp"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeUrl = safeImages[activeIndex] || safeImages[0];
  const hasMultiple = safeImages.length > 1;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % safeImages.length);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (hasMultiple && e.key === "ArrowLeft") {
        setActiveIndex((p) => (p - 1 + safeImages.length) % safeImages.length);
      }
      if (hasMultiple && e.key === "ArrowRight") {
        setActiveIndex((p) => (p + 1) % safeImages.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, hasMultiple, safeImages.length]);

  return (
    <>
      <Card className="lg:col-span-5 justify-between gap-3 p-4 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none group">
        <div className="flex items-center justify-between px-1">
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
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {hasMultiple
              ? `GALLERY // ${String(activeIndex + 1).padStart(2, "0")}/${String(
                  safeImages.length
                ).padStart(2, "0")}`
              : "VISUAL // PREVIEW"}
          </span>
        </div>

        {/* Main Active Frame */}
        <div className="relative w-full min-h-[220px] sm:min-h-[260px] flex-1 rounded-2xl overflow-hidden border border-border/80 bg-muted">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Zoom image"
            className="w-full h-full block cursor-zoom-in"
          >
            <Image
              src={activeUrl}
              alt={`${title} screenshot ${activeIndex + 1}`}
              fill
              unoptimized={
                activeUrl.startsWith("/api/images/") ||
                activeUrl.startsWith("http")
              }
              sizes="(max-width: 1024px) 100vw, 45vw"
              priority
              className="object-cover grayscale-[15%] contrast-110 transition-all duration-500 group-hover:grayscale-0"
            />
          </button>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 size-8 rounded-full border border-border bg-background/85 backdrop-blur-md text-foreground hover:bg-foreground hover:text-background flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <HugeiconsIcon icon={ArrowLeft02Icon} className="size-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 size-8 rounded-full border border-border bg-background/85 backdrop-blur-md text-foreground hover:bg-foreground hover:text-background flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-4" />
              </button>
            </>
          )}
        </div>

        {/* Clickable Thumbnail Strip when > 1 image */}
        {hasMultiple && (
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-thin">
            {safeImages.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                className={cn(
                  "relative w-14 h-10 rounded-lg overflow-hidden border shrink-0 transition-all cursor-pointer",
                  idx === activeIndex
                    ? "border-foreground ring-1 ring-foreground opacity-100"
                    : "border-border/70 opacity-60 hover:opacity-100"
                )}
              >
                <Image
                  src={imgUrl}
                  alt={`Thumb ${idx + 1}`}
                  fill
                  unoptimized
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between px-1 font-mono text-[10px] text-muted-foreground">
          <span className="truncate">{slug}</span>
          <span>{`FIG. ${caseNumber}`}</span>
        </div>
      </Card>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="w-full max-w-5xl flex items-center justify-between mb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono text-xs uppercase tracking-widest">
              {`${title} · ${activeIndex + 1} / ${safeImages.length}`}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close lightbox"
              className="size-9 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
            </button>
          </div>

          <div
            className="relative w-full max-w-5xl h-[70vh] rounded-2xl overflow-hidden border border-white/20 bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeUrl}
              alt={`${title} zoomed ${activeIndex + 1}`}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 size-10 rounded-full border border-white/25 bg-black/70 text-white hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <HugeiconsIcon icon={ArrowLeft02Icon} className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 size-10 rounded-full border border-white/25 bg-black/70 text-white hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <HugeiconsIcon icon={ArrowRight02Icon} className="size-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
