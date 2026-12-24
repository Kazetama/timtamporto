import { EXPERIENCES } from "@/constants/portfolio";
import type { Experience } from "@/app/types";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export interface ManagedExperience extends Experience {
  id: string;
  description: string;
  points: string[];
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface NormalizedExperiencePayload {
  role: string;
  organization: string;
  period: string;
  description: string;
  points: string[];
  sortOrder: number;
}

function normalizePoints(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((item) => String(item).trim())
    .filter(Boolean);
}

export function parseExperiencePayload(
  body: Record<string, unknown>
): NormalizedExperiencePayload {
  return {
    role: String(body.role || "").trim(),
    organization: String(body.organization || "").trim(),
    period: String(body.period || "").trim(),
    description: String(body.description || "").trim(),
    points: normalizePoints(body.points),
    sortOrder: Number.isFinite(Number(body.sortOrder))
      ? Number(body.sortOrder)
      : 0,
  };
}

function safeJsonArray(raw: unknown): string[] {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return normalizePoints(parsed);
  } catch {
    return [];
  }
}

function mapRowToExperience(row: Record<string, unknown>): ManagedExperience {
  return {
    id: String(row.id),
    role: String(row.role || ""),
    organization: String(row.organization || ""),
    period: String(row.period || ""),
    description: String(row.description || ""),
    points: safeJsonArray(row.points),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function fallbackExperiences(): ManagedExperience[] {
  return EXPERIENCES.map((exp, idx) => ({
    id: `fallback-exp-${idx + 1}`,
    role: exp.role,
    organization: exp.organization,
    period: exp.period,
    description: exp.description ?? "",
    points: exp.points ?? [],
    sortOrder: idx + 1,
  }));
}

export async function getAllExperiences(): Promise<ManagedExperience[]> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) {
      return fallbackExperiences();
    }

    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(
      `SELECT * FROM experiences ORDER BY sort_order ASC, created_at DESC`
    );

    return res.rows.map((row) =>
      mapRowToExperience(row as unknown as Record<string, unknown>)
    );
  } catch (error) {
    console.error("Failed to fetch experiences from Turso:", error);
    return fallbackExperiences();
  }
}
