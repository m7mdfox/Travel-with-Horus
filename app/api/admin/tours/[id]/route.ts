import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminError, parseTourInput, saveTourEdit } from "@/lib/admin-tours";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const existing = await prisma.tour.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Tour not found." }, { status: 404 });

    const input = parseTourInput(payload);
    const tour = await saveTourEdit(id, input);
    return NextResponse.json({ tour });
  } catch (error) {
    if (error instanceof AdminError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("PATCH /api/admin/tours/[id] failed", error);
    return NextResponse.json({ error: "Could not save the tour." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  const tour = await prisma.tour.findUnique({ where: { id }, select: { id: true, title: true } });
  if (!tour) return NextResponse.json({ error: "Tour not found." }, { status: 404 });

  const active = await prisma.booking.count({
    where: { tourId: id, status: { notIn: ["cancelled", "completed"] } },
  });
  if (active > 0) {
    return NextResponse.json(
      {
        error: `"${tour.title}" has ${active} active booking${active === 1 ? "" : "s"}. Cancel or complete ${active === 1 ? "it" : "them"} before you delete this tour.`,
      },
      { status: 409 },
    );
  }

  try {
    await prisma.$transaction([
      prisma.booking.deleteMany({ where: { tourId: id } }),
      prisma.tour.delete({ where: { id } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/tours/[id] failed", error);
    return NextResponse.json({ error: "Could not delete the tour." }, { status: 500 });
  }
}
