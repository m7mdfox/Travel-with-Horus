export type Currency = "EGP" | "USD";

export function formatPrice(priceEgp: number, priceUsd: number, currency: Currency) {
  const value = currency === "EGP" ? priceEgp : priceUsd;
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);
  return currency === "EGP" ? `${formatted} EGP` : `$${formatted}`;
}

export function formatDate(date: Date | string, opts?: Intl.DateTimeFormatOptions) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  }).format(d);
}

export function formatDateShort(date: Date | string) {
  return formatDate(date, { day: "numeric", month: "short" });
}

export const DEPARTURE_LABELS: Record<string, string> = {
  available: "Available",
  limited: "Limited Spots",
  soldout: "Fully Booked",
};

export const CATEGORY_META: Record<
  string,
  { label: string; blurb: string; image: string; accent: string }
> = {
  "nile-cruise": { label: "Nile Cruise", image: "/images/hero-nile.jpg", blurb: "Sail between Aswan and Luxor, stopping at temples along the Nile.", accent: "#1E4D7B" },
  dahabia: { label: "Dahabia", image: "/images/dahabiya.jpg", blurb: "Sail slowly with a private crew aboard a traditional dahabia.", accent: "#C85A32" },
  "aswan-nuba": { label: "Aswan-Nuba", image: "/images/nubia.jpg", blurb: "Explore Aswan’s granite islands, village life, and Nubian heritage.", accent: "#D4A03E" },
  "healing-journey": { label: "Healing Journey", image: "/images/philae.jpg", blurb: "Spend unhurried days with local hosts on the islands of the Nile.", accent: "#1E4D7B" },
};

export function categoryOptions(tours: { category: string; heroImage: string; summary: string }[]) {
  const options = new Map(Object.entries(CATEGORY_META));
  for (const tour of tours) {
    if (!options.has(tour.category)) options.set(tour.category, {
      label: tour.category, image: tour.heroImage, blurb: tour.summary, accent: "#D4A03E",
    });
  }
  return Array.from(options, ([slug, meta]) => ({ slug, ...meta }));
}
