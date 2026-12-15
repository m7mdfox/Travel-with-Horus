export const INTERESTS = ["aswan", "nubia", "luxor", "dahabiya"] as const;
export type Interest = (typeof INTERESTS)[number];

export const ACCOMMODATION_TIERS = ["guesthouse", "boutique", "luxury"] as const;
export type AccommodationTier = (typeof ACCOMMODATION_TIERS)[number];

export const INQUIRY_STATUSES = ["new", "contacted", "quoted", "confirmed", "completed", "cancelled", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INTEREST_META: Record<
  Interest,
  { label: string; description: string; image: string; accent: string }
> = {
  aswan: {
    label: "Aswan",
    description: "Granite islands, Philae at dusk and tea on the Corniche.",
    image: "/images/philae.jpg",
    accent: "#C85A32",
  },
  nubia: {
    label: "Nubia",
    description: "Painted villages, Nubian homes and desert silence.",
    image: "/images/nubia.jpg",
    accent: "#D4A03E",
  },
  luxor: {
    label: "Luxor",
    description: "Karnak, the Valley of the Kings and a private guide.",
    image: "/images/luxor.jpg",
    accent: "#1E4D7B",
  },
  dahabiya: {
    label: "Dahabiya",
    description: "A private lateen sail, slow days and candlelit dinners.",
    image: "/images/dahabiya.jpg",
    accent: "#C85A32",
  },
};

export const ACCOMMODATION_META: Record<
  AccommodationTier,
  { label: string; description: string }
> = {
  guesthouse: {
    label: "Nubian guesthouse",
    description: "Family-run, warm and full of colour.",
  },
  boutique: {
    label: "Boutique Nile-view",
    description: "Small stylish hotels, terraces over the water.",
  },
  luxury: {
    label: "Luxury & suites",
    description: "Five-star comfort and a private dahabiya cabin.",
  },
};

export const INQUIRY_STATUS_META: Record<string, { label: string; className: string }> = {
  new: { label: "Waiting for Confirmation", className: "border-gold/60 bg-gold/20 text-[#8a6413]" },
  contacted: { label: "Contacted", className: "border-lapis bg-lapis text-cream" },
  quoted: { label: "Proposal sent", className: "border-[#8a6fb0] bg-[#8a6fb0] text-cream" },
  confirmed: { label: "Confirmed", className: "border-lapis bg-lapis text-cream" },
  completed: { label: "Completed", className: "border-green-700 bg-green-100 text-green-900" },
  cancelled: { label: "Cancelled", className: "border-lapis/20 bg-lapis/10 text-lapis" },
  closed: { label: "Closed", className: "border-lapis/20 bg-lapis/10 text-lapis/55" },
};
