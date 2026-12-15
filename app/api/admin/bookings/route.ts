import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function parseAddOns(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tour: { select: { id: true, title: true, slug: true, heroImage: true, category: true } },
      departure: { select: { id: true, date: true, seats: true, status: true } },
    },
  });

  return NextResponse.json({
    bookings: bookings.map((booking) => ({
      id: booking.id,
      reference: booking.reference,
      status: booking.status,
      archived: booking.archived,
      fullName: booking.fullName,
      email: booking.email,
      phone: booking.phone,
      travelers: booking.travelers,
      addOns: parseAddOns(booking.addOns),
      totalEgp: booking.totalEgp,
      totalUsd: booking.totalUsd,
      notes: booking.notes,
      managerNotes: booking.managerNotes ?? "",
      createdAt: booking.createdAt.toISOString(),
      tour: booking.tour,
      departure: booking.departure
        ? {
            id: booking.departure.id,
            date: booking.departure.date.toISOString(),
            seats: booking.departure.seats,
            status: booking.departure.status,
          }
        : null,
    })),
  });
}
