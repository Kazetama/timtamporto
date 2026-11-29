import { NextResponse } from "next/server";
import {
  createSession,
  isValidEmail,
  normalizeEmail,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = normalizeEmail(body.email || "");
    const password = body.password || "";

    if (!isValidEmail(email) || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi dengan benar." },
        { status: 400 }
      );
    }

    await ensureAuthSchema();
    const db = getTursoClient();

    const result = await db.execute({
      sql: `SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ? LIMIT 1`,
      args: [email],
    });

    const row = result.rows[0];
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const userId = String(row.id);
    const { rawToken } = await createSession(userId);

    const response = NextResponse.json({
      user: {
        id: userId,
        name: String(row.name),
        email: String(row.email),
        role: row.role === "admin" ? "admin" : "user",
        created_at: String(row.created_at),
      },
    });

    setSessionCookie(response, rawToken);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat proses login." },
      { status: 500 }
    );
  }
}
