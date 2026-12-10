import { prisma } from "@/lib/prisma";
import type { Departure, Tour } from "@prisma/client";

export type TourWithDepartures = Tour & { departures: Departure[] };

export type TourView = {
  id: string;
  slug: string;
  title: string;
  category: string;
  tagline: string;
  summary: string;
  description: string;
  heroImage: string;
  gallery: string[];
  durationDays: number;
  priceEgp: number;
  priceUsd: number;
  maxGroup: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  highlights: string[];
  inclusions: string[];
  itinerary: { day: number; title: string; description: string }[];
  departures: { id: string; date: string; status: string; seats: number }[];
  nextDeparture?: { id: string; date: string; status: string; seats: number };
  addOns?: { id: string; name: string; description: string; priceEgp: number; priceUsd: number }[];
};

function parseArray<T>(value: string): T[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function toTourView(
  tour: TourWithDepartures & {
    addOns?: { id: string; name: string; description: string; priceEgp: number; priceUsd: number }[];
  },
): TourView {
  const departures = [...tour.departures]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((d) => ({
      id: d.id,
      date: d.date.toISOString(),
      status: d.status,
      seats: d.seats,
    }));
  const openDepartures = departures.filter((d) => d.status !== "soldout");

  return {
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
    itinerary: parseArray<{ day: number; title: string; description: string }>(tour.itinerary),
    departures,
    nextDeparture: openDepartures[0] ?? departures[0],
    addOns: tour.addOns,
  };
}

const tourInclude = { departures: true } as const;

export async function getTours(): Promise<TourView[]> {
  try {
    const tours = await prisma.tour.findMany({
      include: tourInclude,
      orderBy: [{ featured: "desc" }, { priceEgp: "asc" }],
    });
    return tours.map(toTourView);
  } catch {
    return [];
  }
}

export async function getFeaturedTours(): Promise<TourView[]> {
  try {
    const tours = await getTours();
    return tours.filter((t) => t.featured).slice(0, 4);
  } catch {
    return [];
  }
}

export async function getTourBySlug(slug: string): Promise<TourView | null> {
  try {
    const tour = await prisma.tour.findUnique({
      where: { slug },
      include: { departures: true, addOns: true },
    });
    return tour ? toTourView(tour) : null;
  } catch {
    return null;
  }
}

export type TourFilters = {
  category?: string;
  duration?: string;
  date?: string;
};

export function filterTours(tours: TourView[], { category, duration, date }: TourFilters) {
  return tours.filter((tour) => {
    if (category && category !== "all" && tour.category !== category) return false;

    if (duration && duration !== "any") {
      if (duration === "short" && tour.durationDays > 3) return false;
      if (duration === "mid" && (tour.durationDays < 4 || tour.durationDays > 5)) return false;
      if (duration === "long" && tour.durationDays < 6) return false;
    }

    if (date) {
      const target = new Date(date);
      if (!Number.isNaN(target.getTime())) {
        const hasDeparture = tour.departures.some(
          (d) => new Date(d.date) >= target && d.status !== "soldout",
        );
        if (!hasDeparture) return false;
      }
    }

    return true;
  });
}

export async function getReviews() {
  try {
    return await prisma.review.findMany({ where: { featured: true } });
  } catch {
    return [];
  }
}
