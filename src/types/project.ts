export type ProjectCategory = "work" | "academic" | "personal";

export interface ProjectCategoryMeta {
  id: ProjectCategory;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
}

export const PROJECT_CATEGORIES: Record<ProjectCategory, ProjectCategoryMeta> = {
  work: {
    id: "work",
    label: "Client & Work",
    shortLabel: "Client & Work",
    description: "Freelance, internship, and real-world client systems",
    badgeClass:
      "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    dotClass: "bg-sky-500",
  },
  academic: {
    id: "academic",
    label: "Academic",
    shortLabel: "Academic",
    description: "University coursework, practicums, and campus assignments",
    badgeClass:
      "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400",
    dotClass: "bg-violet-500",
  },
  personal: {
    id: "personal",
    label: "Personal",
    shortLabel: "Personal",
    description: "Independent builds, experiments, and open-source tools",
    badgeClass:
      "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-400",
    dotClass: "bg-teal-500",
  },
};

export const PROJECT_CATEGORY_ORDER: ProjectCategory[] = [
  "work",
  "academic",
  "personal",
];

export function normalizeProjectCategory(raw: unknown): ProjectCategory {
  const val = String(raw || "").trim().toLowerCase();
  if (val === "work" || val === "academic" || val === "personal") {
    return val;
  }
  return "personal";
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  category: ProjectCategory;
  context?: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  status: "completed" | "in-progress" | "archived";
  imageUrl: string;
  images?: string[];
  role: string;
  features: string[];
  challenges: string;
  solutions: string;
}
