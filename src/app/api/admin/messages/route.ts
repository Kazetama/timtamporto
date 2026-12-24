import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAllMessages } from "@/lib/messages-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const messages = await getAllMessages();
    const unreadCount = messages.filter((m) => !m.isRead).length;
    return NextResponse.json({ messages, unreadCount });
  } catch (error) {
    console.error("Admin GET messages error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil pesan masuk dari Turso." },
      { status: 500 }
    );
  }
}
