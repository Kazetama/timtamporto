import { PROJECTS } from "@/constants/portfolio";
import {
  normalizeProjectCategory,
  type Project,
  type ProjectCategory,
} from "@/types/project";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export interface ManagedProject extends Project {
  images: string[];
  sortOrder: number;
  isFeatured: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface NormalizedProjectPayload {
  title: string;
  slug: string;
  description: string;
  longDescription: string;
  category: ProjectCategory;
  context: string;
  role: string;
  imageUrl: string;
  images: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  status: "completed" | "in-progress" | "archived";
  tags: string[];
  features: string[];
  challenges: string;
  solutions: string;
  sortOrder: number;
  isFeatured: number;
}

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeStringArray(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const list: string[] = [];
  for (const item of input) {
    const val = String(item).trim();
    if (val && !seen.has(val)) {
      seen.add(val);
      list.push(val);
    }
  }
  return list;
}

export function parseProjectPayload(
  body: Record<string, unknown>,
  overrideSlug?: string
): NormalizedProjectPayload {
  const title = String(body.title || "").trim();
  const slug = sanitizeSlug(overrideSlug || String(body.slug || title));
  const description = String(body.description || "").trim();
  const longDescription = String(body.longDescription || "").trim();
  const category = normalizeProjectCategory(body.category);
  const context = String(body.context || "").trim();
  const role = String(body.role || "").trim();

  const rawImages = normalizeStringArray(body.images);
  const rawCover = String(body.imageUrl || "").trim();
  const imageUrl = rawCover || rawImages[0] || "/images/timtam_porto.webp";
  const images = rawImages.includes(imageUrl)
    ? rawImages
    : [imageUrl, ...rawImages];

  const githubUrl = body.githubUrl ? String(body.githubUrl).trim() : null;
  const liveUrl = body.liveUrl ? String(body.liveUrl).trim() : null;
  const rawStatus = String(body.status || "completed");
  const status: Project["status"] =
    rawStatus === "in-progress" || rawStatus === "archived"
      ? rawStatus
      : "completed";

  return {
    title,
    slug,
    description,
    longDescription,
    category,
    context,
    role,
    imageUrl,
    images,
    githubUrl,
    liveUrl,
    status,
    tags: normalizeStringArray(body.tags),
    features: normalizeStringArray(body.features),
    challenges: String(body.challenges || "").trim(),
    solutions: String(body.solutions || "").trim(),
    sortOrder: Number.isFinite(Number(body.sortOrder))
      ? Number(body.sortOrder)
      : 0,
    isFeatured: body.isFeatured === false ? 0 : 1,
  };
}

function safeJsonArray(raw: unknown): string[] {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return normalizeStringArray(parsed);
  } catch {
    return [];
  }
}

function mapRowToProject(row: Record<string, unknown>): ManagedProject {
  const rawStatus = String(row.status || "completed");
  const status: Project["status"] =
    rawStatus === "in-progress" || rawStatus === "archived"
      ? rawStatus
      : "completed";

  const imageUrl = String(row.image_url || "/images/timtam_porto.webp");
  const parsedImages = safeJsonArray(row.images);
  const images =
    parsedImages.length > 0
      ? parsedImages.includes(imageUrl)
        ? parsedImages
        : [imageUrl, ...parsedImages]
      : [imageUrl];

  return {
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description),
    longDescription: String(row.long_description || ""),
    category: normalizeProjectCategory(row.category),
    context: row.context ? String(row.context) : undefined,
    tags: safeJsonArray(row.tags),
    githubUrl: row.github_url ? String(row.github_url) : undefined,
    liveUrl: row.live_url ? String(row.live_url) : undefined,
    status,
    imageUrl,
    images,
    role: String(row.role || ""),
    features: safeJsonArray(row.features),
    challenges: String(row.challenges || ""),
    solutions: String(row.solutions || ""),
    sortOrder: Number(row.sort_order ?? 0),
    isFeatured: Number(row.is_featured ?? 1) === 1,
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function fallbackProjects(): ManagedProject[] {
  return PROJECTS.map((p, idx) => ({
    ...p,
    images: p.images?.length ? p.images : [p.imageUrl],
    sortOrder: idx + 1,
    isFeatured: idx < 3,
  }));
}

export async function getAllProjects(): Promise<ManagedProject[]> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) {
      return fallbackProjects();
    }

    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(
      `SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC`
    );

    return res.rows.map((row) =>
      mapRowToProject(row as unknown as Record<string, unknown>)
    );
  } catch (error) {
    console.error("Failed to fetch projects from Turso:", error);
    return fallbackProjects();
  }
}

export async function getFeaturedProjects(
  limit = 3
): Promise<ManagedProject[]> {
  const all = await getAllProjects();
  const featured = all.filter((p) => p.isFeatured);
  return (featured.length > 0 ? featured : all).slice(0, limit);
}

export async function getProjectBySlug(
  slug: string
): Promise<ManagedProject | null> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) {
      return fallbackProjects().find((p) => p.slug === slug) ?? null;
    }

    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute({
      sql: `SELECT * FROM projects WHERE slug = ? LIMIT 1`,
      args: [slug],
    });

    const row = res.rows[0];
    if (!row) return null;
    return mapRowToProject(row as unknown as Record<string, unknown>);
  } catch (error) {
    console.error("Failed to fetch project by slug from Turso:", error);
    return fallbackProjects().find((p) => p.slug === slug) ?? null;
  }
}

export function extractUploadedImageIds(urls: string[]): string[] {
  const ids = new Set<string>();
  const pattern = /^\/api\/images\/([a-zA-Z0-9-]+)$/;
  for (const url of urls) {
    const match = pattern.exec(url.trim());
    if (match?.[1]) {
      ids.add(match[1]);
    }
  }
  return Array.from(ids);
}

export async function cleanupUnreferencedUploadedImages(
  candidateIds: string[]
): Promise<void> {
  if (candidateIds.length === 0) return;

  try {
    await ensureAuthSchema();
    const db = getTursoClient();
    const projectsRes = await db.execute(
      `SELECT image_url, images FROM projects`
    );

    const stillReferenced = new Set<string>();
    for (const row of projectsRes.rows) {
      const urls: string[] = [];
      if (row.image_url) urls.push(String(row.image_url));
      urls.push(...safeJsonArray(row.images));
      for (const id of extractUploadedImageIds(urls)) {
        stillReferenced.add(id);
      }
    }

    for (const id of candidateIds) {
      if (!stillReferenced.has(id)) {
        await db.execute({
          sql: `DELETE FROM uploaded_images WHERE id = ?`,
          args: [id],
        });
      }
    }
  } catch (error) {
    console.warn("Orphan uploaded_images cleanup skipped:", error);
  }
}
