import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  cleanupUnreferencedUploadedImages,
  extractUploadedImageIds,
  getProjectBySlug,
  parseProjectPayload,
} from "@/lib/projects-db";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { slug } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const payload = parseProjectPayload(body, slug);

    if (
      !payload.title ||
      !payload.description ||
      !payload.longDescription ||
      !payload.role ||
      !payload.imageUrl
    ) {
      return NextResponse.json(
        {
          error:
            "Kolom wajib (Judul, Role, Deskripsi Singkat, Overview, dan Gambar) harus diisi.",
        },
        { status: 400 }
      );
    }

    await ensureAuthSchema();
    const db = getTursoClient();

    const previousProject = await getProjectBySlug(slug);
    if (!previousProject) {
      return NextResponse.json(
        { error: "Project tidak ditemukan di database." },
        { status: 404 }
      );
    }

    const oldImageIds = extractUploadedImageIds([
      previousProject.imageUrl,
      ...previousProject.images,
    ]);
    const nextImageIds = new Set(
      extractUploadedImageIds([payload.imageUrl, ...payload.images])
    );
    const removedImageIds = oldImageIds.filter((id) => !nextImageIds.has(id));

    await db.execute({
      sql: `
        UPDATE projects
        SET title = ?, description = ?, long_description = ?, category = ?, context = ?, tags = ?,
            github_url = ?, live_url = ?, status = ?, image_url = ?, images = ?,
            role = ?, features = ?, challenges = ?, solutions = ?, sort_order = ?,
            is_featured = ?, updated_at = ?
        WHERE slug = ?
      `,
      args: [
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
        new Date().toISOString(),
        slug,
      ],
    });

    await cleanupUnreferencedUploadedImages(removedImageIds);

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, slug });
  } catch (error) {
    console.error("Admin PATCH project error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui project di Turso." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { slug } = await context.params;
    await ensureAuthSchema();
    const db = getTursoClient();

    const targetProject = await getProjectBySlug(slug);
    const candidateImageIds = targetProject
      ? extractUploadedImageIds([
          targetProject.imageUrl,
          ...targetProject.images,
        ])
      : [];

    await db.execute({
      sql: `DELETE FROM projects WHERE slug = ?`,
      args: [slug],
    });

    await cleanupUnreferencedUploadedImages(candidateImageIds);

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, slug });
  } catch (error) {
    console.error("Admin DELETE project error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus project dari Turso." },
      { status: 500 }
    );
  }
}
