import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PROJECT_CATEGORIES, type Project } from "@/types/project";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  index: number;
  imageHeightClass?: string;
}

export function ProjectCard({
  project,
  index,
  imageHeightClass = "h-44",
}: ProjectCardProps) {
  const formattedIndex = String(index + 1).padStart(2, "0");
  const categoryMeta = PROJECT_CATEGORIES[project.category];

  return (
    <Card className="group overflow-hidden justify-between gap-0 p-0 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none transition-colors hover:border-foreground/50">
      {/* Top Card Metadata Strip */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-border/70">
        <span className="font-mono text-[10px] font-bold text-muted-foreground shrink-0">
          {`PRJ // ${formattedIndex}`}
        </span>
        <div className="flex items-center gap-1.5 min-w-0">
          <Badge
            variant="outline"
            className={cn(
              "h-5 px-2 rounded-full font-mono text-[9px] font-bold uppercase tracking-wider",
              categoryMeta.badgeClass
            )}
          >
            <span className={`size-1.5 rounded-full ${categoryMeta.dotClass}`} />
            {categoryMeta.shortLabel}
          </Badge>
          <Badge
            variant="outline"
            className="h-5 px-2 rounded-full border-border bg-muted/50 font-mono text-[9px] uppercase tracking-wider text-foreground"
          >
            <span
              className={`size-1.5 rounded-full ${
                project.status === "completed"
                  ? "bg-emerald-500"
                  : project.status === "in-progress"
                  ? "bg-amber-400"
                  : "bg-zinc-400"
              }`}
            />
            {project.status === "in-progress" ? "WIP" : project.status}
          </Badge>
        </div>
      </div>

      {/* Framed Image Tile */}
      <div className="p-3 pb-0">
        <div
          className={`relative w-full ${imageHeightClass} rounded-xl overflow-hidden border border-border/80 bg-muted`}
        >
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            unoptimized={
              project.imageUrl.startsWith("/api/images/") ||
              project.imageUrl.startsWith("http")
            }
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover grayscale-[35%] contrast-110 transition-all duration-500 group-hover:grayscale-0 group-hover:scale-105"
          />
        </div>
      </div>

      {/* Body & Footer */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-base font-extrabold tracking-tight text-foreground line-clamp-1">
              {project.title}
            </h3>
            {project.context && (
              <span className="font-mono text-[10px] text-muted-foreground line-clamp-1">
                {project.context}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {project.description}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="font-mono text-[9px] font-semibold uppercase tracking-wider text-foreground/80 bg-muted/60 px-2 py-0.5 rounded-full border border-border/70"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="font-mono text-[9px] text-muted-foreground px-1.5 py-0.5">
                +{project.tags.length - 3}
              </span>
            )}
          </div>

          <Button
            asChild
            variant="outline"
            className="w-full h-9 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-bold text-xs tracking-tight transition-colors"
          >
            <Link href={`/projects/${project.slug}`}>
              <span>Inspect Project</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
