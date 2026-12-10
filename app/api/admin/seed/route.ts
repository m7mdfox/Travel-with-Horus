import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { seedDatabaseIfEmpty } from "@/lib/seed-data";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const result = await seedDatabaseIfEmpty();
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("POST /api/admin/seed failed", error);
    return NextResponse.json(
      { error: "Could not seed the database. Check the server logs." },
      { status: 500 },
    );
  }
}
