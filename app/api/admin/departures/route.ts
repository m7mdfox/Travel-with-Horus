import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { parseDay, seatStatus } from "@/lib/admin-tours";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const tourId = typeof body.tourId === "string" ? body.tourId : "";
  const date = parseDay(body.date);
  const seats = Number(body.seats);

  if (!tourId) return NextResponse.json({ error: "Choose a tour." }, { status: 400 });
  if (!date) return NextResponse.json({ error: "Choose a valid date." }, { status: 400 });
  if (!Number.isFinite(seats) || seats < 0 || seats > 500) {
    return NextResponse.json({ error: "Seats must be between 0 and 500." }, { status: 400 });
  }

  const tour = await prisma.tour.findUnique({ where: { id: tourId }, select: { id: true } });
  if (!tour) return NextResponse.json({ error: "Tour not found." }, { status: 404 });

  const safeSeats = Math.trunc(seats);
  const departure = await prisma.departure.create({
    data: { tourId, date, seats: safeSeats, status: seatStatus(safeSeats) },
  });

  return NextResponse.json(
    {
      departure: {
        id: departure.id,
        date: departure.date.toISOString(),
        seats: departure.seats,
        status: departure.status,
      },
    },
    { status: 201 },
  );
}
