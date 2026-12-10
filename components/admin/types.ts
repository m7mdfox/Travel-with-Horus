export type AdminAddOn = {
  id?: string;
  name: string;
  description: string;
  priceEgp: number;
  priceUsd: number;
};

export type AdminDeparture = {
  id: string;
  date: string;
  seats: number;
  status: string;
  bookings?: number;
};

export type AdminTour = {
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
  activeBookings: number;
  departures: AdminDeparture[];
  addOns: AdminAddOn[];
};

export type AdminBooking = {
  id: string;
  reference: string;
  status: string;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  addOns: { id: string; name: string; priceEgp: number; priceUsd: number }[];
  totalEgp: number;
  totalUsd: number;
  notes: string | null;
  managerNotes: string;
  createdAt: string;
  tour: { id: string; title: string; slug: string; heroImage: string; category: string };
  departure: { id: string; date: string; seats: number; status: string } | null;
};

export type AdminInquiry = {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  preferredDates: string;
  durationDays: number;
  interests: string[];
  accommodationTier: string;
  notes: string | null;
  status: string;
  managerNotes: string;
  createdAt: string;
};

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

export const bookingStatusMeta: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "border-gold/60 bg-gold/20 text-[#8a6413]" },
  confirmed: { label: "Confirmed", className: "border-lapis bg-lapis text-cream" },
  completed: { label: "Completed", className: "border-[#2f7d62] bg-[#2f7d62] text-cream" },
  cancelled: { label: "Cancelled", className: "border-lapis/20 bg-lapis/10 text-lapis/55" },
};

export const departureStatusMeta: Record<string, { label: string; className: string }> = {
  available: { label: "Available", className: "bg-lapis text-cream" },
  limited: { label: "Limited", className: "bg-gold text-lapis" },
  soldout: { label: "Sold out", className: "bg-lapis/25 text-lapis/70" },
};

export const CATEGORY_LABELS: Record<string, string> = {
  aswan: "Aswan",
  nubia: "Nubia",
  luxor: "Luxor",
  dahabiya: "Dahabiya",
};

export const IMAGE_PRESETS = [
  "/images/philae.jpg",
  "/images/nubia.jpg",
  "/images/nubia-desert.jpg",
  "/images/luxor.jpg",
  "/images/valley-kings.jpg",
  "/images/dahabiya.jpg",
  "/images/dahabiya-deck.jpg",
  "/images/felucca.jpg",
  "/images/hero-nile.jpg",
];

export function shortDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function money(egp: number, usd: number) {
  const e = new Intl.NumberFormat("en-US").format(egp);
  const u = new Intl.NumberFormat("en-US").format(usd);
  return { egp: `${e} EGP`, usd: `$${u}` };
}

export function amount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}
