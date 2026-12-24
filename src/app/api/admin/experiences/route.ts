import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getAllExperiences,
  parseExperiencePayload,
} from "@/lib/experiences-db";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const experiences = await getAllExperiences();
    return NextResponse.json({ experiences });
  } catch (error) {
    console.error("Admin GET experiences error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar experience dari Turso." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const payload = parseExperiencePayload(body);

    if (!payload.role || !payload.organization || !payload.period) {
      return NextResponse.json(
        {
          error:
            "Kolom wajib (Role / Jabatan, Organisasi / Perusahaan, dan Periode) harus diisi.",
        },
        { status: 400 }
      );
    }

    await ensureAuthSchema();
    const db = getTursoClient();

    const id = randomUUID();
    const now = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO experiences (
          id, role, organization, period, description, points,
          sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        payload.role,
        payload.organization,
        payload.period,
        payload.description,
        JSON.stringify(payload.points),
        payload.sortOrder,
        now,
        now,
      ],
    });

    revalidatePath("/");

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("Admin POST experience error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan experience baru ke Turso." },
      { status: 500 }
    );
  }
}
