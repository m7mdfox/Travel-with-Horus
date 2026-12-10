import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteParams = { params: Promise<{ reference: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { reference } = await params;
  const code = reference.trim().toUpperCase();

  if (!/^TWH-\d{4}-[A-Z0-9]{4}$/.test(code)) {
    return NextResponse.json(
      { error: "A booking reference looks like TWH-2026-AB12." },
      { status: 400 },
    );
  }

  const booking = await prisma.booking.findUnique({
    where: { reference: code },
    include: {
      tour: { select: { title: true, slug: true, heroImage: true, category: true } },
      departure: { select: { date: true, status: true, seats: true } },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "No booking found with that reference." }, { status: 404 });
  }

  let addOns: unknown[] = [];
  try {
    const parsed = JSON.parse(booking.addOns);
    if (Array.isArray(parsed)) addOns = parsed;
  } catch {
    addOns = [];
  }

  return NextResponse.json({
    booking: {
      reference: booking.reference,
      status: booking.status,
      createdAt: booking.createdAt.toISOString(),
      fullName: booking.fullName,
      email: booking.email,
      travelers: booking.travelers,
      notes: booking.notes,
      addOns,
      totalEgp: booking.totalEgp,
      totalUsd: booking.totalUsd,
      tour: booking.tour,
      departure: booking.departure
        ? {
            date: booking.departure.date.toISOString(),
            status: booking.departure.status,
            seats: booking.departure.seats,
          }
        : null,
    },
  });
}
