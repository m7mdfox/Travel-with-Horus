import { prisma } from "@/lib/prisma";
import { INLINE_TOUR_PHOTO_MAX, INLINE_TOUR_PHOTO_PREFIX } from "@/lib/inline-tour-photo";

import { CATEGORY_META } from "@/lib/format";

export class AdminError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Seat rules shared by the booking engine and the manager tools. */
export function seatStatus(seats: number) {
  const value = Math.max(0, Math.trunc(seats));
  if (value === 0) return "soldout";
  if (value <= 4) return "limited";
  return "available";
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export async function uniqueSlug(base: string, excludeId?: string) {
  const root = base || `journey-${Date.now()}`;
  let candidate = root;
  let n = 2;
  while (true) {
    const clash = await prisma.tour.findUnique({ where: { slug: candidate } });
    if (!clash || clash.id === excludeId) return candidate;
    candidate = `${root}-${n}`;
    n += 1;
  }
}

/** Dates travel as YYYY-MM-DD; store them at noon UTC so time zones never shift a day. */
export function parseDay(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  const text = value.trim();
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T12:00:00.000Z` : text);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function dayInputValue(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().slice(0, 10);
}

type Raw = Record<string, unknown>;

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function numberValue(value: unknown, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function stringList(value: unknown, max = 24) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, max);
}

function tourPhoto(value: string) {
  if (!/^data:/i.test(value)) return value;
  if (value.length > INLINE_TOUR_PHOTO_MAX) {
    throw new AdminError(400, "An inline photo is too large. Upload it again to compress it.");
  }

  const prefix = INLINE_TOUR_PHOTO_PREFIX.exec(value);
  const base64 = prefix ? value.slice(prefix[0].length) : "";
  if (!prefix || base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new AdminError(400, "An inline photo must be a valid JPEG, WebP or PNG image.");
  }
  const header = Buffer.from(base64.slice(0, 16), "base64");
  const signatures = {
    jpeg: header.subarray(0, 3).toString("hex") === "ffd8ff",
    png: header.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
    webp: header.toString("latin1", 0, 4) === "RIFF" && header.toString("latin1", 8, 12) === "WEBP",
  };
  if (!signatures[prefix[1].toLowerCase() as keyof typeof signatures]) {
    throw new AdminError(400, "An inline photo must match its JPEG, WebP or PNG format.");
  }
  return value;
}

export type DepartureInput = { id?: string; date: string; seats: number };
export type AddOnInput = {
  perPerson: boolean;
  id?: string;
  name: string;
  description: string;
  priceEgp: number;
  priceUsd: number;
};
export type ItineraryInput = { title: string; description: string };

export type TourInput = {
  slug?: string;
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
  featured: boolean;
  highlights: string[];
  inclusions: string[];
  itinerary: ItineraryInput[];
  departures: DepartureInput[];
  addOns: AddOnInput[];
};

export function parseTourInput(body: unknown): TourInput {
  if (!body || typeof body !== "object") throw new AdminError(400, "Invalid request body.");
  const raw = body as Raw;

  const title = text(raw.title, 140);
  if (title.length < 3) throw new AdminError(400, "Give the tour a title of at least 3 characters.");

  const enteredCategory = typeof raw.category === "string" ? raw.category.trim().replace(/\s+/g, " ") : "";
  if (!enteredCategory || enteredCategory.length > 64 || enteredCategory.toLowerCase() === "all") {
    throw new AdminError(400, "Enter a category name of up to 64 characters. “All” is reserved.");
  }
  const category = Object.entries(CATEGORY_META).find(([key, meta]) =>
    [key, meta.label.toLowerCase()].includes(enteredCategory.toLowerCase()),
  )?.[0] ?? enteredCategory;

  const priceEgp = numberValue(raw.priceEgp, -1);
  const priceUsd = numberValue(raw.priceUsd, -1);
  if (priceEgp < 0 || priceUsd < 0) throw new AdminError(400, "Prices must be zero or more.");

  const durationDays = numberValue(raw.durationDays, 1);
  if (durationDays < 1 || durationDays > 30) {
    throw new AdminError(400, "Duration must be between 1 and 30 days.");
  }

  const maxGroup = numberValue(raw.maxGroup, 12);
  if (maxGroup < 1 || maxGroup > 60) {
    throw new AdminError(400, "Group size must be between 1 and 60.");
  }

  const itinerary = Array.isArray(raw.itinerary)
    ? raw.itinerary
        .filter((item): item is Raw => !!item && typeof item === "object")
        .map((item) => ({
          title: text(item.title, 160) || "Day",
          description: text(item.description, 1200),
        }))
        .slice(0, 30)
    : [];

  const departures: DepartureInput[] = [];
  if (Array.isArray(raw.departures)) {
    for (const item of raw.departures.slice(0, 60)) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Raw;
      const date = parseDay(entry.date);
      if (!date) continue;
      departures.push({
        id: typeof entry.id === "string" && entry.id ? entry.id : undefined,
        date: dayInputValue(date),
        seats: Math.min(500, Math.max(0, numberValue(entry.seats, 8))),
      });
    }
  }

  const addOns: AddOnInput[] = [];
  if (Array.isArray(raw.addOns)) {
    for (const item of raw.addOns.slice(0, 20)) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Raw;
      const name = text(entry.name, 80);
      if (!name) continue;
      addOns.push({
        id: typeof entry.id === "string" && entry.id ? entry.id : undefined,
        name,
        description: text(entry.description, 400),
        priceEgp: Math.max(0, numberValue(entry.priceEgp, 0)),
        priceUsd: Math.max(0, numberValue(entry.priceUsd, 0)),
        perPerson: entry.perPerson !== false,
      });
    }
  }

  return {
    slug: slugify(text(raw.slug, 90)) || undefined,
    title,
    category,
    tagline: text(raw.tagline, 160),
    summary: text(raw.summary, 420),
    description: text(raw.description, 5000),
    heroImage: (typeof raw.heroImage === "string" ? tourPhoto(raw.heroImage.trim()) : "") || "/images/hero-nile.jpg",
    gallery: stringList(raw.gallery, 12).map(tourPhoto),
    durationDays,
    priceEgp,
    priceUsd,
    maxGroup,
    featured: raw.featured === true,
    highlights: stringList(raw.highlights),
    inclusions: stringList(raw.inclusions),
    itinerary,
    departures,
    addOns,
  };
}

export async function saveTourEdit(tourId: string, input: TourInput) {
  const slug = input.slug
    ? await uniqueSlug(input.slug, tourId)
    : (await prisma.tour.findUnique({ where: { id: tourId }, select: { slug: true } }))?.slug;

  return prisma.$transaction(async (tx) => {
    await tx.tour.update({
      where: { id: tourId },
      data: {
        ...(slug ? { slug } : {}),
        title: input.title,
        category: input.category,
        tagline: input.tagline,
        summary: input.summary,
        description: input.description,
        heroImage: input.heroImage,
        gallery: JSON.stringify(input.gallery),
        highlights: JSON.stringify(input.highlights),
        inclusions: JSON.stringify(input.inclusions),
        itinerary: JSON.stringify(
          input.itinerary.map((item, index) => ({ day: index + 1, ...item })),
        ),
        durationDays: input.durationDays,
        priceEgp: input.priceEgp,
        priceUsd: input.priceUsd,
        maxGroup: input.maxGroup,
        featured: input.featured,
      },
    });

    const existing = await tx.departure.findMany({
      where: { tourId },
      include: { _count: { select: { bookings: true } } },
    });
    const kept = new Set<string>();

    for (const departure of input.departures) {
      const date = parseDay(departure.date);
      if (!date) continue;
      const seats = departure.seats;
      if (departure.id && existing.some((entry) => entry.id === departure.id)) {
        await tx.departure.update({
          where: { id: departure.id },
          data: { date, seats, status: seatStatus(seats) },
        });
        kept.add(departure.id);
      } else {
        const created = await tx.departure.create({
          data: { tourId, date, seats, status: seatStatus(seats) },
        });
        kept.add(created.id);
      }
    }

    for (const entry of existing) {
      // Keep any date that still has bookings, so history never loses its link.
      if (kept.has(entry.id) || entry._count.bookings > 0) continue;
      await tx.departure.delete({ where: { id: entry.id } });
    }

    // Bookings keep their own price snapshot, so the catalogue can be replaced.
    await tx.addOn.deleteMany({ where: { tourId } });
    if (input.addOns.length > 0) {
      await tx.addOn.createMany({
        data: input.addOns.map((addOn) => ({
          tourId,
          name: addOn.name,
          description: addOn.description,
          priceEgp: addOn.priceEgp,
          priceUsd: addOn.priceUsd,
          perPerson: addOn.perPerson,
        })),
      });
    }

    return tx.tour.findUniqueOrThrow({ where: { id: tourId }, select: { id: true, slug: true } });
  });
}
