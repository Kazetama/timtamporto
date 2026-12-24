import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { parseExperiencePayload } from "@/lib/experiences-db";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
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

    const existing = await db.execute({
      sql: `SELECT id FROM experiences WHERE id = ? LIMIT 1`,
      args: [id],
    });

    if (existing.rows.length === 0) {
      return NextResponse.json(
        { error: "Data experience tidak ditemukan di database." },
        { status: 404 }
      );
    }

    await db.execute({
      sql: `
        UPDATE experiences
        SET role = ?, organization = ?, period = ?, description = ?,
            points = ?, sort_order = ?, updated_at = ?
        WHERE id = ?
      `,
      args: [
        payload.role,
        payload.organization,
        payload.period,
        payload.description,
        JSON.stringify(payload.points),
        payload.sortOrder,
        new Date().toISOString(),
        id,
      ],
    });

    revalidatePath("/");

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Admin PATCH experience error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui experience di Turso." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    await ensureAuthSchema();
    const db = getTursoClient();

    await db.execute({
      sql: `DELETE FROM experiences WHERE id = ?`,
      args: [id],
    });

    revalidatePath("/");

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Admin DELETE experience error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus experience dari Turso." },
      { status: 500 }
    );
  }
}
