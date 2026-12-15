import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { seatStatus } from "@/lib/admin-tours";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "confirmed", "cancelled", "completed"] as const;

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    const payload = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error();
    body = payload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const nextStatus =
    typeof body.status === "string" ? body.status.trim().toLowerCase() : undefined;
  if (nextStatus && !STATUSES.includes(nextStatus as (typeof STATUSES)[number])) {
    return NextResponse.json(
      { error: 'Status must be "pending", "confirmed", "cancelled" or "completed".' },
      { status: 400 },
    );
  }

  if (body.managerNotes !== undefined && typeof body.managerNotes !== "string") {
    return NextResponse.json({ error: "Manager notes must be text." }, { status: 400 });
  }
  const archived = body.archived;
  if (archived !== undefined && typeof archived !== "boolean") {
    return NextResponse.json({ error: "Archive state must be true or false." }, { status: 400 });
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id } });
      if (!booking) throw new Error("NOT_FOUND");

      const from = booking.status;
      const to = nextStatus ?? from;
      let seatNote: string | null = null;

      if (booking.departureId && from !== to) {
        const departure = await tx.departure.findUnique({ where: { id: booking.departureId } });

        if (departure) {
          let seats = departure.seats;

          // Cancelling gives the seats back.
          if (to === "cancelled" && from !== "cancelled") {
            seats += booking.travelers;
            seatNote = `${booking.travelers} seat${booking.travelers === 1 ? "" : "s"} returned to ${departure.date.toISOString().slice(0, 10)}.`;
          }

          // Re-instating a cancelled booking takes the seats again.
          if (from === "cancelled" && to !== "cancelled") {
            if (departure.seats < booking.travelers) {
              throw new Error("NO_SEATS");
            }
            seats -= booking.travelers;
            seatNote = `${booking.travelers} seat${booking.travelers === 1 ? "" : "s"} taken again on ${departure.date.toISOString().slice(0, 10)}.`;
          }

          if (seats !== departure.seats) {
            await tx.departure.update({
              where: { id: departure.id },
              data: { seats, status: seatStatus(seats) },
            });
          }
        }
      }

      return {
        booking: await tx.booking.update({
          where: { id },
          data: {
            ...(nextStatus ? { status: nextStatus } : {}),
            ...(archived !== undefined ? { archived } : {}),
            ...(body.managerNotes !== undefined
              ? { managerNotes: String(body.managerNotes).trim().slice(0, 1000) }
              : {}),
          },
          include: {
            tour: { select: { id: true, title: true } },
            departure: { select: { id: true, date: true, seats: true, status: true } },
          },
        }),
        seatNote,
      };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    return NextResponse.json({
      ok: true,
      seatNote: updated.seatNote,
      booking: {
        id: updated.booking.id,
        reference: updated.booking.reference,
        status: updated.booking.status,
        archived: updated.booking.archived,
        managerNotes: updated.booking.managerNotes ?? "",
        departure: updated.booking.departure
          ? {
              id: updated.booking.departure.id,
              date: updated.booking.departure.date.toISOString(),
              seats: updated.booking.departure.seats,
              status: updated.booking.departure.status,
            }
          : null,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (error instanceof Error && error.message === "NO_SEATS") {
      return NextResponse.json(
        { error: "That departure no longer has enough free seats to reinstate this booking." },
        { status: 409 },
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return NextResponse.json({ error: "The booking just changed. Refresh and try again." }, { status: 409 });
    }
    console.error("PATCH /api/admin/bookings/[id] failed", error);
    return NextResponse.json({ error: "Could not update the booking." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.delete({ where: { id } });
      if (booking.departureId && booking.status !== "cancelled") {
        const departure = await tx.departure.update({
          where: { id: booking.departureId },
          data: { seats: { increment: booking.travelers } },
        });
        await tx.departure.update({
          where: { id: departure.id },
          data: { status: seatStatus(departure.seats) },
        });
      }
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") return NextResponse.json({ error: "Booking not found." }, { status: 404 });
      if (error.code === "P2034") {
        return NextResponse.json({ error: "The booking just changed. Refresh and try again." }, { status: 409 });
      }
    }
    console.error("DELETE /api/admin/bookings/[id] failed", error);
    return NextResponse.json({ error: "Could not delete the booking." }, { status: 500 });
  }
}
