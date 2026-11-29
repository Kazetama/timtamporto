import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

const ALLOWED_MIME_TYPES = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
]);

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Format gambar harus WebP, PNG, JPG, atau GIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 2 MB setelah kompresi." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const dataBase64 = buffer.toString("base64");
    const id = randomUUID();

    await ensureAuthSchema();
    const db = getTursoClient();

    await db.execute({
      sql: `
        INSERT INTO uploaded_images (id, filename, mime_type, data_base64, size_bytes, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        file.name || `${id}.webp`,
        file.type,
        dataBase64,
        file.size,
        new Date().toISOString(),
      ],
    });

    return NextResponse.json(
      {
        id,
        url: `/api/images/${id}`,
        sizeBytes: file.size,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin upload error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan gambar ke database Turso." },
      { status: 500 }
    );
  }
}
