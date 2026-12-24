import fs from "node:fs";
import path from "node:path";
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

async function main() {
  loadEnvLocal();

  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (!url || !authToken) {
    console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in .env.local");
    process.exit(1);
  }

  const db = createClient({ url, authToken });

  console.log("Connecting to Turso:", url);
  await db.execute("SELECT 1");
  console.log("Connection OK.");

  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS projects (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        long_description TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'personal',
        context TEXT NOT NULL DEFAULT '',
        tags TEXT NOT NULL DEFAULT '[]',
        github_url TEXT,
        live_url TEXT,
        status TEXT NOT NULL DEFAULT 'completed',
        image_url TEXT NOT NULL,
        images TEXT NOT NULL DEFAULT '[]',
        role TEXT NOT NULL,
        features TEXT NOT NULL DEFAULT '[]',
        challenges TEXT NOT NULL DEFAULT '',
        solutions TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_featured INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS uploaded_images (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        data_base64 TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS experiences (
        id TEXT PRIMARY KEY,
        role TEXT NOT NULL,
        organization TEXT NOT NULL,
        period TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        points TEXT NOT NULL DEFAULT '[]',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        topic TEXT NOT NULL DEFAULT '',
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS cv_documents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        filename TEXT NOT NULL,
        mime_type TEXT NOT NULL DEFAULT 'application/pdf',
        data_base64 TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        download_count INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,
      `CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)`,
      `CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at)`,
      `CREATE INDEX IF NOT EXISTS idx_projects_sort ON projects(sort_order, created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_experiences_sort ON experiences(sort_order, created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(is_read, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_cv_active ON cv_documents(is_active, created_at DESC)`,
    ],
    "write"
  );

  const tableInfo = await db.execute("PRAGMA table_info(projects)");
  const existingCols = new Set(tableInfo.rows.map((col) => String(col.name)));
  if (!existingCols.has("images")) {
    await db.execute("ALTER TABLE projects ADD COLUMN images TEXT NOT NULL DEFAULT '[]'");
    console.log("Migrated projects table: added 'images' column.");
  }
  if (!existingCols.has("category")) {
    await db.execute("ALTER TABLE projects ADD COLUMN category TEXT NOT NULL DEFAULT 'personal'");
    console.log("Migrated projects table: added 'category' column.");
  }
  if (!existingCols.has("context")) {
    await db.execute("ALTER TABLE projects ADD COLUMN context TEXT NOT NULL DEFAULT ''");
    console.log("Migrated projects table: added 'context' column.");
  }

  const tablesRes = await db.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
  );
  console.log(
    "Tables ready:",
    tablesRes.rows.map((r) => r.name).join(", ")
  );

  const usersCount = await db.execute("SELECT COUNT(*) AS total FROM users");
  const projectsCount = await db.execute("SELECT COUNT(*) AS total FROM projects");
  const experiencesCount = await db.execute("SELECT COUNT(*) AS total FROM experiences");
  const messagesCount = await db.execute("SELECT COUNT(*) AS total FROM messages");
  const cvCount = await db.execute("SELECT COUNT(*) AS total FROM cv_documents");
  console.log(
    "Users:",
    usersCount.rows[0]?.total ?? 0,
    "| Projects:",
    projectsCount.rows[0]?.total ?? 0,
    "| Experiences:",
    experiencesCount.rows[0]?.total ?? 0,
    "| Messages:",
    messagesCount.rows[0]?.total ?? 0,
    "| CVs:",
    cvCount.rows[0]?.total ?? 0
  );
}

main().catch((err) => {
  console.error("Turso setup failed:", err);
  process.exit(1);
});
