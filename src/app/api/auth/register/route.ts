import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createSession,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  setSessionCookie,
} from "@/lib/auth";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = normalizeEmail(body.email || "");
    const password = body.password || "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Nama minimal 2 karakter." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Kata sandi minimal 8 karakter." },
        { status: 400 }
      );
    }

    await ensureAuthSchema();
    const db = getTursoClient();

    const countResult = await db.execute(
      `SELECT COUNT(*) AS total FROM users`
    );
    const totalUsers = Number(countResult.rows[0]?.total ?? 0);

    if (totalUsers > 0 && process.env.ALLOW_PUBLIC_SIGNUP === "false") {
      return NextResponse.json(
        { error: "Pendaftaran akun baru sedang ditutup oleh admin." },
        { status: 403 }
      );
    }

    const existing = await db.execute({
      sql: `SELECT id FROM users WHERE email = ? LIMIT 1`,
      args: [email],
    });

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const userId = randomUUID();
    const passwordHash = hashPassword(password);
    const role = totalUsers === 0 ? "admin" : "user";
    const createdAt = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [userId, name, email, passwordHash, role, createdAt],
    });

    const { rawToken } = await createSession(userId);
    const response = NextResponse.json(
      {
        user: {
          id: userId,
          name,
          email,
          role,
          created_at: createdAt,
        },
      },
      { status: 201 }
    );

    setSessionCookie(response, rawToken);
    return response;
  } catch (error) {
    console.error("Register error:", error);
    const message = error instanceof Error ? error.message : "";
    if (message.toLowerCase().includes("unique")) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal membuat akun. Periksa koneksi database Turso." },
      { status: 500 }
    );
  }
}
