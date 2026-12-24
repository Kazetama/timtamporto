import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAllCvDocuments, sanitizePdfFilename } from "@/lib/cv-db";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export const dynamic = "force-dynamic";

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const documents = await getAllCvDocuments();
    return NextResponse.json({ documents });
  } catch (error) {
    console.error("Admin GET /api/admin/cv error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar CV dari Turso." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawTitle = String(formData.get("title") || "").trim();
    const notes = String(formData.get("notes") || "").trim().slice(0, 500);
    const setActive = String(formData.get("setActive") ?? "true") !== "false";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File CV (PDF) belum dipilih." },
        { status: 400 }
      );
    }

    const isPdfMime = file.type === "application/pdf";
    const isPdfName = file.name.toLowerCase().endsWith(".pdf");
    if (!isPdfMime && !isPdfName) {
      return NextResponse.json(
        { error: "Format file CV harus berupa PDF (.pdf)." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_CV_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file PDF maksimal 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Verify PDF magic header (%PDF-)
    const signature = buffer.subarray(0, 5).toString("ascii");
    if (signature !== "%PDF-") {
      return NextResponse.json(
        { error: "File tidak valid. Pastikan file benar-benar dokumen PDF." },
        { status: 400 }
      );
    }

    const id = randomUUID();
    const filename = sanitizePdfFilename(file.name);
    const title =
      rawTitle ||
      file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim() ||
      "Curriculum Vitae";
    const dataBase64 = buffer.toString("base64");
    const now = new Date().toISOString();

    await ensureAuthSchema();
    const db = getTursoClient();

    if (setActive) {
      await db.execute(`UPDATE cv_documents SET is_active = 0`);
    }

    await db.execute({
      sql: `
        INSERT INTO cv_documents (
          id, title, filename, mime_type, data_base64, size_bytes,
          notes, download_count, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, 'application/pdf', ?, ?, ?, 0, ?, ?, ?)
      `,
      args: [
        id,
        title,
        filename,
        dataBase64,
        buffer.length,
        notes,
        setActive ? 1 : 0,
        now,
        now,
      ],
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin/cv");

    return NextResponse.json(
      { ok: true, id, filename, sizeBytes: buffer.length },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin POST /api/admin/cv error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan file CV ke Turso." },
      { status: 500 }
    );
  }
}
