import { NextResponse } from "next/server";
import { getActiveCvFile, sanitizePdfFilename } from "@/lib/cv-db";
import { getTursoClient } from "@/lib/turso";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const cv = await getActiveCvFile();
    if (!cv || !cv.dataBase64) {
      return new NextResponse("CV belum tersedia.", { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const forceDownload =
      searchParams.get("download") === "1" ||
      searchParams.get("download") === "true";

    // Track download/view count safely
    try {
      const db = getTursoClient();
      await db.execute({
        sql: `UPDATE cv_documents SET download_count = download_count + 1 WHERE id = ?`,
        args: [cv.id],
      });
    } catch (countErr) {
      console.warn("Failed incrementing CV download count:", countErr);
    }

    const buffer = Buffer.from(cv.dataBase64, "base64");
    const safeName = sanitizePdfFilename(cv.filename);
    const disposition = forceDownload ? "attachment" : "inline";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": cv.mimeType || "application/pdf",
        "Content-Disposition": `${disposition}; filename="${safeName}"`,
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Public GET /api/cv error:", error);
    return new NextResponse("Gagal memuat file CV.", { status: 500 });
  }
}
