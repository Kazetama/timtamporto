import { createClient, type Client } from "@libsql/client";
import { EXPERIENCES, PROJECTS } from "@/constants/portfolio";

let cachedClient: Client | null = null;
let schemaInitPromise: Promise<void> | null = null;

export function getTursoClient(): Client {
  if (cachedClient) {
    return cachedClient;
  }

  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (!url) {
    throw new Error(
      "TURSO_DATABASE_URL is not configured in environment variables."
    );
  }

  cachedClient = createClient({
    url,
    authToken: authToken || undefined,
  });

  return cachedClient;
}

export async function ensureAuthSchema(): Promise<void> {
  if (!schemaInitPromise) {
    schemaInitPromise = (async () => {
      const db = getTursoClient();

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

      // Migrate existing projects table if newer columns do not exist yet
      const tableInfo = await db.execute(`PRAGMA table_info(projects)`);
      const existingCols = new Set(
        tableInfo.rows.map((col) => String(col.name))
      );
      if (!existingCols.has("images")) {
        await db.execute(
          `ALTER TABLE projects ADD COLUMN images TEXT NOT NULL DEFAULT '[]'`
        );
      }
      if (!existingCols.has("category")) {
        await db.execute(
          `ALTER TABLE projects ADD COLUMN category TEXT NOT NULL DEFAULT 'personal'`
        );
      }
      if (!existingCols.has("context")) {
        await db.execute(
          `ALTER TABLE projects ADD COLUMN context TEXT NOT NULL DEFAULT ''`
        );
      }

      // Seed initial default projects once if never seeded yet
      const seedFlag = await db.execute({
        sql: `SELECT value FROM app_settings WHERE key = 'projects_seeded' LIMIT 1`,
        args: [],
      });

      if (seedFlag.rows.length === 0) {
        const countRes = await db.execute(
          `SELECT COUNT(*) AS total FROM projects`
        );
        const existingCount = Number(countRes.rows[0]?.total ?? 0);

        if (existingCount === 0) {
          const now = new Date().toISOString();
          for (let i = 0; i < PROJECTS.length; i++) {
            const p = PROJECTS[i];
            const initialImages = p.images?.length
              ? p.images
              : [p.imageUrl];
            await db.execute({
              sql: `
                INSERT OR IGNORE INTO projects (
                  slug, title, description, long_description, category, context, tags,
                  github_url, live_url, status, image_url, images, role,
                  features, challenges, solutions, sort_order, is_featured,
                  created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `,
              args: [
                p.slug,
                p.title,
                p.description,
                p.longDescription,
                p.category ?? "personal",
                p.context ?? "",
                JSON.stringify(p.tags ?? []),
                p.githubUrl ?? null,
                p.liveUrl ?? null,
                p.status,
                p.imageUrl,
                JSON.stringify(initialImages),
                p.role,
                JSON.stringify(p.features ?? []),
                p.challenges ?? "",
                p.solutions ?? "",
                i + 1,
                i < 3 ? 1 : 0,
                now,
                now,
              ],
            });
          }
        }

        await db.execute({
          sql: `INSERT OR IGNORE INTO app_settings (key, value) VALUES ('projects_seeded', '1')`,
          args: [],
        });
      }

      // Seed initial default experiences once if never seeded yet
      const expSeedFlag = await db.execute({
        sql: `SELECT value FROM app_settings WHERE key = 'experiences_seeded' LIMIT 1`,
        args: [],
      });

      if (expSeedFlag.rows.length === 0) {
        const expCountRes = await db.execute(
          `SELECT COUNT(*) AS total FROM experiences`
        );
        const existingExpCount = Number(expCountRes.rows[0]?.total ?? 0);

        if (existingExpCount === 0) {
          const now = new Date().toISOString();
          for (let i = 0; i < EXPERIENCES.length; i++) {
            const exp = EXPERIENCES[i];
            await db.execute({
              sql: `
                INSERT OR IGNORE INTO experiences (
                  id, role, organization, period, description, points,
                  sort_order, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
              `,
              args: [
                `seed-exp-${i + 1}`,
                exp.role,
                exp.organization,
                exp.period,
                exp.description ?? "",
                JSON.stringify(exp.points ?? []),
                i + 1,
                now,
                now,
              ],
            });
          }
        }

        await db.execute({
          sql: `INSERT OR IGNORE INTO app_settings (key, value) VALUES ('experiences_seeded', '1')`,
          args: [],
        });
      }
    })().catch((err) => {
      schemaInitPromise = null;
      throw err;
    });
  }

  return schemaInitPromise;
}
