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
  aswan: {
    label: "Aswan",
    blurb: "Granite islands, Nubian sunsets and temples that float on the Nile.",
    image: "/images/philae.jpg",
    accent: "#C85A32",
  },
  nubia: {
    label: "Nubia",
    blurb: "Painted villages, warm welcomes and desert silence older than kings.",
    image: "/images/nubia.jpg",
    accent: "#D4A03E",
  },
  luxor: {
    label: "Luxor",
    blurb: "The world's greatest open-air museum, from Karnak to the Valley of the Kings.",
    image: "/images/luxor.jpg",
    accent: "#1E4D7B",
  },
  dahabiya: {
    label: "Dahabiya",
    blurb: "Private lateen-sail cruises, slow days and candlelit dinners on deck.",
    image: "/images/dahabiya.jpg",
    accent: "#C85A32",
  },
};
