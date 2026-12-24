import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  topic: string;
  isRead: boolean;
  createdAt: string;
}

function mapRowToMessage(row: Record<string, unknown>): ContactMessage {
  return {
    id: String(row.id),
    name: String(row.name || ""),
    email: String(row.email || ""),
    subject: String(row.subject || ""),
    message: String(row.message || ""),
    topic: String(row.topic || ""),
    isRead: Number(row.is_read ?? 0) === 1,
    createdAt: String(row.created_at || ""),
  };
}

export async function getAllMessages(): Promise<ContactMessage[]> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) return [];
    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(
      `SELECT * FROM messages ORDER BY is_read ASC, created_at DESC`
    );
    return res.rows.map((row) =>
      mapRowToMessage(row as unknown as Record<string, unknown>)
    );
  } catch (error) {
    console.error("Failed to fetch messages from Turso:", error);
    return [];
  }
}

export async function getUnreadMessagesCount(): Promise<number> {
  try {
    if (!process.env.TURSO_DATABASE_URL?.trim()) return 0;
    await ensureAuthSchema();
    const db = getTursoClient();
    const res = await db.execute(
      `SELECT COUNT(*) AS total FROM messages WHERE is_read = 0`
    );
    return Number(res.rows[0]?.total ?? 0);
  } catch (error) {
    console.error("Failed to count unread messages:", error);
    return 0;
  }
}
