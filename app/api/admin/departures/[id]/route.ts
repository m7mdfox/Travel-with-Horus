import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { parseDay, seatStatus } from "@/lib/admin-tours";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const departure = await prisma.departure.findUnique({ where: { id } });
  if (!departure) return NextResponse.json({ error: "Departure not found." }, { status: 404 });

  const data: { seats?: number; date?: Date; status?: string } = {};

  if (body.seats !== undefined) {
    const seats = Number(body.seats);
    if (!Number.isFinite(seats) || seats < 0 || seats > 500) {
      return NextResponse.json({ error: "Seats must be between 0 and 500." }, { status: 400 });
    }
    data.seats = Math.trunc(seats);
    data.status = seatStatus(data.seats);
  }

  if (body.date !== undefined) {
    const date = parseDay(body.date);
    if (!date) return NextResponse.json({ error: "Choose a valid date." }, { status: 400 });
    data.date = date;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const updated = await prisma.departure.update({ where: { id }, data });

  return NextResponse.json({
    departure: {
      id: updated.id,
      date: updated.date.toISOString(),
      seats: updated.seats,
      status: updated.status,
    },
  });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const bookingCount = await prisma.booking.count({ where: { departureId: id } });
  if (bookingCount > 0) {
    return NextResponse.json(
      { error: "This date has bookings. Cancel them before you delete the date." },
      { status: 409 },
    );
  }

  await prisma.departure.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
