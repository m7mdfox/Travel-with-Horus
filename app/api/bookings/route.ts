import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { calculateJourneyPrice } from "@/lib/journey-price";
import { prisma } from "@/lib/prisma";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type BookingInput = {
  tourId: string;
  departureId?: string | null;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  addOnIds: string[];
  currency: "EGP" | "USD";
  notes?: string | null;
};

export type BookingReceipt = {
  id: string;
  reference: string;
  status: string;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  notes: string | null;
  addOns: { id: string; name: string; priceEgp: number; priceUsd: number }[];
  totalEgp: number;
  totalUsd: number;
  createdAt: string;
  tourId: string;
  tourTitle: string;
  tourSlug: string;
  departureId: string | null;
  departureDate: string | null;
  currency: "EGP" | "USD";
};

function parseAddOns(value: string): BookingReceipt["addOns"] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeReference(year: number) {
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  }
  return `TWH-${year}-${suffix}`;
}

function validate(body: unknown): BookingInput {
  if (!body || typeof body !== "object") throw new HttpError(400, "Invalid request body.");
  const raw = body as Record<string, unknown>;

  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const tourId = str(raw.tourId);
  if (!tourId) throw new HttpError(400, "A tour is required.");

  const departureId = str(raw.departureId) || null;

  const fullName = str(raw.fullName);
  if (fullName.length < 2 || fullName.length > 100) {
    throw new HttpError(400, "Please enter your full name (2–100 characters).");
  }

  const email = str(raw.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
    throw new HttpError(400, "Please enter a valid email address.");
  }

  const phone = str(raw.phone);
  if (phone.replace(/\D/g, "").length < 6 || phone.length > 30) {
    throw new HttpError(400, "Please enter a valid phone number.");
  }

  const travelers = Number(raw.travelers);
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 40) {
    throw new HttpError(400, "Travelers must be a whole number of 1 or more.");
  }

  const addOnIds = Array.isArray(raw.addOnIds)
    ? Array.from(
        new Set(
          raw.addOnIds.filter((id): id is string => typeof id === "string" && id.length > 0),
        ),
      )
    : [];
  if (addOnIds.length > 10) throw new HttpError(400, "Too many add-ons selected.");

  const currency = raw.currency === "USD" ? "USD" : raw.currency === "EGP" ? "EGP" : null;
  if (!currency) throw new HttpError(400, 'Currency must be "EGP" or "USD".');

  const notes = typeof raw.notes === "string" ? raw.notes.trim().slice(0, 800) : null;

  return {
    tourId,
    departureId,
    fullName,
    email,
    phone,
    travelers,
    addOnIds,
    currency,
    notes: notes || null,
  };
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  let input: BookingInput;
  try {
    input = validate(payload);
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const tour = await tx.tour.findUnique({
        where: { id: input.tourId },
        include: { addOns: true },
      });
      if (!tour || tour.archived) throw new HttpError(404, "This journey no longer exists.");

      if (tour.priceEgp === 0 && tour.priceUsd === 0) {
        throw new HttpError(400, "Contact us for a quote before booking this journey.");
      }

      if (input.travelers > tour.maxGroup) {
        throw new HttpError(400, `This journey accepts a maximum of ${tour.maxGroup} travellers.`);
      }

      const selectedAddOns = tour.addOns.filter((addOn) => input.addOnIds.includes(addOn.id));
      if (selectedAddOns.length !== input.addOnIds.length) {
        throw new HttpError(400, "One or more add-ons are not available for this journey.");
      }

      let departureId: string | null = null;
      let departureDate: Date | null = null;

      if (input.departureId) {
        const departure = await tx.departure.findUnique({
          where: { id: input.departureId },
        });
        if (!departure || departure.tourId !== tour.id) {
          throw new HttpError(404, "That departure was not found for this journey.");
        }
        if (departure.status === "soldout" || departure.seats < input.travelers) {
          throw new HttpError(409, "Not enough seats remain on that departure.");
        }

        const seats = departure.seats - input.travelers;
        await tx.departure.update({
          where: { id: departure.id },
          data: {
            seats,
            status: seats === 0 ? "soldout" : seats <= 4 ? "limited" : "available",
          },
        });

        departureId = departure.id;
        departureDate = departure.date;
      }

      const { totalEgp, totalUsd } = calculateJourneyPrice(tour, selectedAddOns, input.travelers);

      // Human-readable, unique reference: TWH-YYYY-XXXX
      const year = new Date().getFullYear();
      let reference = "";
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const candidate = makeReference(year);
        const taken = await tx.booking.findUnique({ where: { reference: candidate } });
        if (!taken) {
          reference = candidate;
          break;
        }
      }
      if (!reference) throw new HttpError(503, "Could not allocate a booking reference. Try again.");

      const created = await tx.booking.create({
        data: {
          reference,
          tourId: tour.id,
          departureId,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          travelers: input.travelers,
          addOns: JSON.stringify(
            selectedAddOns.map((addOn) => ({
              id: addOn.id,
              name: addOn.name,
              priceEgp: addOn.priceEgp,
              priceUsd: addOn.priceUsd,
              perPerson: addOn.perPerson,
            })),
          ),
          totalEgp,
          totalUsd,
          status: "pending",
          notes: input.notes,
        },
      });

      return {
        ...created,
        tourTitle: tour.title,
        tourSlug: tour.slug,
        departureDate,
      };
    });

    const receipt: BookingReceipt = {
      id: booking.id,
      reference: booking.reference,
      status: booking.status,
      fullName: booking.fullName,
      email: booking.email,
      phone: booking.phone,
      travelers: booking.travelers,
      notes: booking.notes,
      addOns: parseAddOns(booking.addOns),
      totalEgp: booking.totalEgp,
      totalUsd: booking.totalUsd,
      createdAt: booking.createdAt.toISOString(),
      tourId: booking.tourId,
      tourTitle: booking.tourTitle,
      tourSlug: booking.tourSlug,
      departureId: booking.departureId,
      departureDate: booking.departureDate ? booking.departureDate.toISOString() : null,
      currency: input.currency,
    };

    return NextResponse.json(
      { booking: receipt, message: "Reservation received. Our concierge will confirm shortly." },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/bookings failed", error);
    return NextResponse.json(
      { error: "We could not save the reservation. Please try again." },
      { status: 500 },
    );
  }
}
