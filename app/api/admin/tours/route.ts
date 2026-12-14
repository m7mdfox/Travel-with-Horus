import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import {
  AdminError,
  parseTourInput,
  seatStatus,
  uniqueSlug,
  slugify,
} from "@/lib/admin-tours";

export const dynamic = "force-dynamic";

function parseArray<T>(value: string): T[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const [tours, activeCounts] = await Promise.all([
    prisma.tour.findMany({
      where: { archived: false },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
      include: {
        departures: { orderBy: { date: "asc" }, include: { _count: { select: { bookings: true } } } },
        addOns: { orderBy: { name: "asc" } },
      },
    }),
    prisma.booking.groupBy({
      by: ["tourId"],
      where: { status: { not: "cancelled" } },
      _count: { _all: true },
    }),
  ]);

  const counts = new Map(activeCounts.map((row) => [row.tourId, row._count._all]));

  return NextResponse.json({
    tours: tours.map((tour) => ({
      id: tour.id,
      slug: tour.slug,
      title: tour.title,
      category: tour.category,
      tagline: tour.tagline,
      summary: tour.summary,
      description: tour.description,
      heroImage: tour.heroImage,
      gallery: parseArray<string>(tour.gallery),
      durationDays: tour.durationDays,
      priceEgp: tour.priceEgp,
      priceUsd: tour.priceUsd,
      maxGroup: tour.maxGroup,
      rating: tour.rating,
      reviewCount: tour.reviewCount,
      featured: tour.featured,
      highlights: parseArray<string>(tour.highlights),
      inclusions: parseArray<string>(tour.inclusions),
      itinerary: parseArray<{ day: number; title: string; description: string }>(
        tour.itinerary,
      ),
      activeBookings: counts.get(tour.id) ?? 0,
      departures: tour.departures.map((departure) => ({
        id: departure.id,
        date: departure.date.toISOString(),
        seats: departure.seats,
        status: departure.status,
        bookings: departure._count.bookings,
      })),
      addOns: tour.addOns.map((addOn) => ({
        id: addOn.id,
        name: addOn.name,
        description: addOn.description,
        priceEgp: addOn.priceEgp,
        priceUsd: addOn.priceUsd,
        perPerson: addOn.perPerson,
      })),
    })),
  });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  let input;
  try {
    input = parseTourInput(payload);
  } catch (error) {
    if (error instanceof AdminError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Could not read the tour." }, { status: 400 });
  }

  try {
    const slug = await uniqueSlug(input.slug ?? slugify(input.title));
    const departureDates = new Set<string>();
    const departures = input.departures.filter((departure) => {
      if (departureDates.has(departure.date)) return false;
      departureDates.add(departure.date);
      return true;
    });

    const tour = await prisma.tour.create({
      data: {
        slug,
        title: input.title,
        category: input.category,
        tagline: input.tagline,
        summary: input.summary,
        description: input.description,
        heroImage: input.heroImage,
        gallery: JSON.stringify(input.gallery),
        durationDays: input.durationDays,
        priceEgp: input.priceEgp,
        priceUsd: input.priceUsd,
        maxGroup: input.maxGroup,
        rating: 4.8,
        reviewCount: 0,
        highlights: JSON.stringify(input.highlights),
        inclusions: JSON.stringify(input.inclusions),
        itinerary: JSON.stringify(
          input.itinerary.map((item, index) => ({ day: index + 1, ...item })),
        ),
        featured: input.featured,
        departures: {
          create: departures.map((departure) => ({
            date: new Date(`${departure.date}T12:00:00.000Z`),
            seats: departure.seats,
            status: seatStatus(departure.seats),
          })),
        },
        addOns: { create: input.addOns.map(({ id: _id, ...addOn }) => addOn) },
      },
      select: { id: true, slug: true, title: true },
    });

    return NextResponse.json({ tour }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/tours failed", error);
    return NextResponse.json({ error: "Could not create the tour." }, { status: 500 });
  }
}
