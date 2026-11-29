import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureAuthSchema, getTursoClient } from "@/lib/turso";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureAuthSchema();
    const db = getTursoClient();

    const [user, countResult] = await Promise.all([
      getCurrentUser(),
      db.execute(`SELECT COUNT(*) AS total FROM users`),
    ]);

    const totalUsers = Number(countResult.rows[0]?.total ?? 0);

    return NextResponse.json({
      authenticated: Boolean(user),
      user,
      setupRequired: totalUsers === 0,
      signupAllowed:
        totalUsers === 0 || process.env.ALLOW_PUBLIC_SIGNUP !== "false",
      dbStatus: "connected",
    });
  } catch (error) {
    console.error("Auth status error:", error);
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        setupRequired: false,
        signupAllowed: true,
        dbStatus: "error",
      },
      { status: 500 }
    );
  }
}
