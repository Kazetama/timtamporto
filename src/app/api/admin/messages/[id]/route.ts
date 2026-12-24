import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { isRead?: boolean };
    const isRead = body.isRead ? 1 : 0;

    await ensureAuthSchema();
    const db = getTursoClient();

    await db.execute({
      sql: `UPDATE messages SET is_read = ? WHERE id = ?`,
      args: [isRead, id],
    });

    revalidatePath("/admin/messages");
    return NextResponse.json({ ok: true, id, isRead: Boolean(isRead) });
  } catch (error) {
    console.error("Admin PATCH message error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesan." },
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
      sql: `DELETE FROM messages WHERE id = ?`,
      args: [id],
    });

    revalidatePath("/admin/messages");
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Admin DELETE message error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus pesan dari Turso." },
      { status: 500 }
    );
  }
}
