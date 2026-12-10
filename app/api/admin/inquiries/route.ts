import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { INQUIRY_STATUSES } from "@/lib/inquiry";

export const dynamic = "force-dynamic";

function parseInterests(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const inquiries = await prisma.customInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    inquiries: inquiries.map((inquiry) => ({
      id: inquiry.id,
      reference: inquiry.reference,
      fullName: inquiry.fullName,
      email: inquiry.email,
      phone: inquiry.phone,
      travelers: inquiry.travelers,
      preferredDates: inquiry.preferredDates,
      durationDays: inquiry.durationDays,
      interests: parseInterests(inquiry.interests),
      accommodationTier: inquiry.accommodationTier,
      notes: inquiry.notes,
      status: inquiry.status,
      managerNotes: inquiry.managerNotes ?? "",
      createdAt: inquiry.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) return NextResponse.json({ error: "Inquiry id is required." }, { status: 400 });

  const nextStatus =
    typeof body.status === "string" ? body.status.trim().toLowerCase() : undefined;
  if (
    nextStatus &&
    !(INQUIRY_STATUSES as readonly string[]).includes(nextStatus)
  ) {
    return NextResponse.json(
      { error: `Status must be one of: ${INQUIRY_STATUSES.join(", ")}.` },
      { status: 400 },
    );
  }

  if (body.managerNotes !== undefined && typeof body.managerNotes !== "string") {
    return NextResponse.json({ error: "Manager notes must be text." }, { status: 400 });
  }

  if (!nextStatus && body.managerNotes === undefined) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  try {
    const existing = await prisma.customInquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    const updated = await prisma.customInquiry.update({
      where: { id },
      data: {
        ...(nextStatus ? { status: nextStatus } : {}),
        ...(body.managerNotes !== undefined
          ? { managerNotes: String(body.managerNotes).trim().slice(0, 2000) }
          : {}),
      },
    });

    return NextResponse.json({
      ok: true,
      inquiry: {
        id: updated.id,
        reference: updated.reference,
        status: updated.status,
        managerNotes: updated.managerNotes ?? "",
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/inquiries failed", error);
    return NextResponse.json({ error: "Could not update the inquiry." }, { status: 500 });
  }
}
