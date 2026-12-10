export const TOUR_DURATIONS = [
  { value: "all", label: "Any Length" },
  { value: "day-trips", label: "Day Trips (1–2d)" },
  { value: "multi-day", label: "Multi-Day (3–4d)" },
  { value: "voyages", label: "Dahabiya Voyages (5d+)" },
];

// Keep the ranges encoded in previously shared tour URLs.
const legacyDurations = [
  { value: "short", label: "Up to 3 days" },
  { value: "mid", label: "4–5 days" },
  { value: "long", label: "6+ days" },
];

export function tourDurationOptions(value: string) {
  const legacy = legacyDurations.find((option) => option.value === value);
  return legacy ? [...TOUR_DURATIONS, legacy] : TOUR_DURATIONS;
}

export function isTourDuration(value: string) {
  return tourDurationOptions(value).some((option) => option.value === value);
}

export function matchesTourDuration(days: number, value?: string) {
  switch (value) {
    case "day-trips": return days >= 1 && days <= 2;
    case "multi-day": return days >= 3 && days <= 4;
    case "voyages": return days >= 5;
    case "short": return days <= 3;
    case "mid": return days >= 4 && days <= 5;
    case "long": return days >= 6;
    default: return true;
  }
}
