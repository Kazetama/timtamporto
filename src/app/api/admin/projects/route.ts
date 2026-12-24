import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAllProjects, parseProjectPayload } from "@/lib/projects-db";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const projects = await getAllProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Admin GET projects error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar project dari Turso." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const payload = parseProjectPayload(body);

    if (
      !payload.title ||
      !payload.slug ||
      !payload.description ||
      !payload.longDescription ||
      !payload.role ||
      !payload.imageUrl
    ) {
      return NextResponse.json(
        {
          error:
            "Kolom wajib (Judul, Slug, Role, Deskripsi Singkat, Overview, dan Gambar) harus diisi.",
        },
        { status: 400 }
      );
    }

    await ensureAuthSchema();
    const db = getTursoClient();

    const existing = await db.execute({
      sql: `SELECT slug FROM projects WHERE slug = ? LIMIT 1`,
      args: [payload.slug],
    });

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: `Slug "${payload.slug}" sudah dipakai project lain.` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO projects (
          slug, title, description, long_description, category, context, tags,
          github_url, live_url, status, image_url, images, role,
          features, challenges, solutions, sort_order, is_featured,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        payload.slug,
        payload.title,
        payload.description,
        payload.longDescription,
        payload.category,
        payload.context,
        JSON.stringify(payload.tags),
        payload.githubUrl,
        payload.liveUrl,
        payload.status,
        payload.imageUrl,
        JSON.stringify(payload.images),
        payload.role,
        JSON.stringify(payload.features),
        payload.challenges,
        payload.solutions,
        payload.sortOrder,
        payload.isFeatured,
        now,
        now,
      ],
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${payload.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, slug: payload.slug }, { status: 201 });
  } catch (error) {
    console.error("Admin POST project error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan project baru ke Turso." },
      { status: 500 }
    );
  }
}
