import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isValidEmail, normalizeEmail } from "@/lib/auth";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
      topic?: string;
      website?: string; // honeypot anti-spam field
    };

    // Silently accept bot submissions that fill the hidden honeypot field
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const name = String(body.name || "").trim();
    const email = normalizeEmail(String(body.email || ""));
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const topic = String(body.topic || "").trim().slice(0, 60);

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Nama harus terdiri dari 2–120 karakter." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (subject.length < 2 || subject.length > 180) {
      return NextResponse.json(
        { error: "Subjek harus terdiri dari 2–180 karakter." },
        { status: 400 }
      );
    }

    if (message.length < 5 || message.length > 2000) {
      return NextResponse.json(
        { error: "Pesan harus terdiri dari 5–2000 karakter." },
        { status: 400 }
      );
    }

    await ensureAuthSchema();
    const db = getTursoClient();

    const id = randomUUID();
    const createdAt = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO messages (id, name, email, subject, message, topic, is_read, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?)
      `,
      args: [id, name, email, subject, message, topic, createdAt],
    });

    return NextResponse.json({ ok: true, id, createdAt }, { status: 201 });
  } catch (error) {
    console.error("Contact POST error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan. Silakan coba lagi atau gunakan Direct Email." },
      { status: 500 }
    );
  }
}
