import { NextResponse } from "next/server";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await ensureAuthSchema();
    const db = getTursoClient();

    const result = await db.execute({
      sql: `SELECT mime_type, data_base64 FROM uploaded_images WHERE id = ? LIMIT 1`,
      args: [id],
    });

    const row = result.rows[0];
    if (!row) {
      return new NextResponse("Image not found", { status: 404 });
    }

    const mimeType = String(row.mime_type || "image/webp");
    const dataBase64 = String(row.data_base64 || "");
    const buffer = Buffer.from(dataBase64, "base64");

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Serve uploaded image error:", error);
    return new NextResponse("Error loading image", { status: 500 });
  }
}
