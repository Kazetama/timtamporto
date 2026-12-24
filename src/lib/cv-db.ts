import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export interface CvDocumentMeta {
  id: string;
  title: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  notes: string;
  downloadCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CvDocumentBinary {
  id: string;
  title: string;
  filename: string;
  mimeType: string;
  dataBase64: string;
  sizeBytes: number;
}

function mapRowToMeta(row: Record<string, unknown>): CvDocumentMeta {
  return {
    id: String(row.id),
    title: String(row.title || "Curriculum Vitae"),
    filename: String(row.filename || "CV.pdf"),
    mimeType: String(row.mime_type || "application/pdf"),
    sizeBytes: Number(row.size_bytes ?? 0),
    notes: String(row.notes || ""),
    downloadCount: Number(row.download_count ?? 0),
    isActive: Number(row.is_active ?? 0) === 1,
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function sanitizePdfFilename(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^\w.\-() ]+/g, "_")
    .replace(/\s+/g, "_");
  const base = cleaned || "CV_Teuku_Aryansyah_Pratama.pdf";
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

export async function getAllCvDocuments(): Promise<CvDocumentMeta[]> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) return [];
    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(`
      SELECT id, title, filename, mime_type, size_bytes, notes,
             download_count, is_active, created_at, updated_at
      FROM cv_documents
      ORDER BY is_active DESC, created_at DESC
    `);
    return res.rows.map((row) =>
      mapRowToMeta(row as unknown as Record<string, unknown>)
    );
  } catch (error) {
    console.error("Failed to fetch CV documents from Turso:", error);
    return [];
  }
}

export async function getActiveCvMeta(): Promise<CvDocumentMeta | null> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) return null;
    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(`
      SELECT id, title, filename, mime_type, size_bytes, notes,
             download_count, is_active, created_at, updated_at
      FROM cv_documents
      WHERE is_active = 1
      ORDER BY updated_at DESC, created_at DESC
      LIMIT 1
    `);
    const row = res.rows[0];
    if (!row) return null;
    return mapRowToMeta(row as unknown as Record<string, unknown>);
  } catch (error) {
    console.error("Failed to fetch active CV metadata:", error);
    return null;
  }
}

export async function getActiveCvFile(): Promise<CvDocumentBinary | null> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) return null;
    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(`
      SELECT id, title, filename, mime_type, data_base64, size_bytes
      FROM cv_documents
      WHERE is_active = 1
      ORDER BY updated_at DESC, created_at DESC
      LIMIT 1
    `);
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      title: String(row.title || "Curriculum Vitae"),
      filename: String(row.filename || "CV.pdf"),
      mimeType: String(row.mime_type || "application/pdf"),
      dataBase64: String(row.data_base64 || ""),
      sizeBytes: Number(row.size_bytes ?? 0),
    };
  } catch (error) {
    console.error("Failed to fetch active CV binary:", error);
    return null;
  }
}

export async function getCvFileById(
  id: string
): Promise<CvDocumentBinary | null> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) return null;
    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute({
      sql: `
        SELECT id, title, filename, mime_type, data_base64, size_bytes
        FROM cv_documents
        WHERE id = ?
        LIMIT 1
      `,
      args: [id],
    });
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      title: String(row.title || "Curriculum Vitae"),
      filename: String(row.filename || "CV.pdf"),
      mimeType: String(row.mime_type || "application/pdf"),
      dataBase64: String(row.data_base64 || ""),
      sizeBytes: Number(row.size_bytes ?? 0),
    };
  } catch (error) {
    console.error("Failed to fetch CV binary by ID:", error);
    return null;
  }
}
