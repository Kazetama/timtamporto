import {
  createHash,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export const SESSION_COOKIE_NAME = "timtam_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  created_at: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;

  const expectedBuffer = Buffer.from(keyHex, "hex");
  const actualBuffer = scryptSync(password, salt, 64);

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}

export function hashSessionToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export async function createSession(
  userId: string
): Promise<{ rawToken: string; expiresAt: string }> {
  await ensureAuthSchema();
  const db = getTursoClient();

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const sessionId = randomUUID();
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_SECONDS * 1000
  ).toISOString();

  await db.execute({
    sql: `INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`,
    args: [sessionId, userId, tokenHash, expiresAt],
  });

  return { rawToken, expiresAt };
}

export function setSessionCookie(response: NextResponse, rawToken: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function destroySession(rawToken?: string): Promise<void> {
  if (!rawToken) return;
  await ensureAuthSchema();
  const db = getTursoClient();
  const tokenHash = hashSessionToken(rawToken);

  await db.execute({
    sql: `DELETE FROM sessions WHERE token_hash = ?`,
    args: [tokenHash],
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  await ensureAuthSchema();
  const db = getTursoClient();
  const tokenHash = hashSessionToken(rawToken);

  const result = await db.execute({
    sql: `
      SELECT u.id, u.name, u.email, u.role, u.created_at, s.expires_at
      FROM sessions s
      INNER JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
      LIMIT 1
    `,
    args: [tokenHash],
  });

  const row = result.rows[0];
  if (!row) return null;

  const expiresAt = String(row.expires_at || "");
  if (!expiresAt || expiresAt <= new Date().toISOString()) {
    await db.execute({
      sql: `DELETE FROM sessions WHERE token_hash = ?`,
      args: [tokenHash],
    });
    return null;
  }

  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role === "admin" ? "admin" : "user",
    created_at: String(row.created_at),
  };
}

export async function requireAdmin(): Promise<
  { user: AuthUser; errorResponse?: never } | { user?: never; errorResponse: Response }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: Response.json(
        { error: "Autentikasi diperlukan." },
        { status: 401 }
      ),
    };
  }
  if (user.role !== "admin") {
    return {
      errorResponse: Response.json(
        { error: "Akses ditolak. Hanya admin yang diizinkan." },
        { status: 403 }
      ),
    };
  }
  return { user };
}
