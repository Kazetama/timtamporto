import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCvFileById, sanitizePdfFilename } from "@/lib/cv-db";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const cv = await getCvFileById(id);
    if (!cv || !cv.dataBase64) {
      return new NextResponse("CV tidak ditemukan.", { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const forceDownload =
      searchParams.get("download") === "1" ||
      searchParams.get("download") === "true";

    const buffer = Buffer.from(cv.dataBase64, "base64");
    const safeName = sanitizePdfFilename(cv.filename);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": cv.mimeType || "application/pdf",
        "Content-Disposition": `${forceDownload ? "attachment" : "inline"}; filename="${safeName}"`,
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Admin GET /api/admin/cv/[id] error:", error);
    return new NextResponse("Gagal memuat file CV.", { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      title?: string;
      notes?: string;
      isActive?: boolean;
    };

    await ensureAuthSchema();
    const db = getTursoClient();

    const existingRes = await db.execute({
      sql: `SELECT id, title, notes, is_active FROM cv_documents WHERE id = ? LIMIT 1`,
      args: [id],
    });
    const existing = existingRes.rows[0];
    if (!existing) {
      return NextResponse.json(
        { error: "Dokumen CV tidak ditemukan." },
        { status: 404 }
      );
    }

    const nextTitle =
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim()
        : String(existing.title);
    const nextNotes =
      typeof body.notes === "string"
        ? body.notes.trim().slice(0, 500)
        : String(existing.notes || "");
    const activateNow = body.isActive === true;

    if (activateNow) {
      await db.execute(`UPDATE cv_documents SET is_active = 0`);
    }

    await db.execute({
      sql: `
        UPDATE cv_documents
        SET title = ?, notes = ?, is_active = ?, updated_at = ?
        WHERE id = ?
      `,
      args: [
        nextTitle,
        nextNotes,
        activateNow ? 1 : Number(existing.is_active ?? 0),
        new Date().toISOString(),
        id,
      ],
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin/cv");

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Admin PATCH /api/admin/cv/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data CV." },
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

    const targetRes = await db.execute({
      sql: `SELECT is_active FROM cv_documents WHERE id = ? LIMIT 1`,
      args: [id],
    });
    const wasActive = Number(targetRes.rows[0]?.is_active ?? 0) === 1;

    await db.execute({
      sql: `DELETE FROM cv_documents WHERE id = ?`,
      args: [id],
    });

    // If the active CV was deleted, auto-promote the most recent remaining one
    if (wasActive) {
      const latestRes = await db.execute(`
        SELECT id FROM cv_documents ORDER BY created_at DESC LIMIT 1
      `);
      const nextId = latestRes.rows[0]?.id;
      if (nextId) {
        await db.execute({
          sql: `UPDATE cv_documents SET is_active = 1, updated_at = ? WHERE id = ?`,
          args: [new Date().toISOString(), String(nextId)],
        });
      }
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/cv");

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Admin DELETE /api/admin/cv/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus CV dari Turso." },
      { status: 500 }
    );
  }
}
