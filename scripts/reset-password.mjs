import fs from "node:fs";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { createClient } from "@libsql/client";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

async function main() {
  loadEnvLocal();

  const [, , rawEmail, newPassword] = process.argv;
  const email = (rawEmail || "").trim().toLowerCase();

  if (!email || !newPassword) {
    console.error(
      'Usage: node scripts/reset-password.mjs <email> "<new-password>"'
    );
    process.exit(1);
  }

  if (newPassword.length < 8) {
    console.error("Password baru minimal 8 karakter.");
    process.exit(1);
  }

  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (!url || !authToken) {
    console.error(
      "Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in .env.local"
    );
    process.exit(1);
  }

  const db = createClient({ url, authToken });

  const userRes = await db.execute({
    sql: "SELECT id, name, email, role FROM users WHERE email = ? LIMIT 1",
    args: [email],
  });

  const user = userRes.rows[0];
  if (!user) {
    console.error(`User dengan email "${email}" tidak ditemukan.`);
    process.exit(1);
  }

  const passwordHash = hashPassword(newPassword);

  await db.batch(
    [
      {
        sql: "UPDATE users SET password_hash = ? WHERE id = ?",
        args: [passwordHash, String(user.id)],
      },
      {
        sql: "DELETE FROM sessions WHERE user_id = ?",
        args: [String(user.id)],
      },
    ],
    "write"
  );

  console.log(
    `Password untuk ${user.email} (${user.role}) berhasil direset dan semua sesi lama telah dihapus.`
  );
}

main().catch((err) => {
  console.error("Reset password gagal:", err);
  process.exit(1);
});
