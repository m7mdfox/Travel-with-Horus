type Price = { priceEgp: number; priceUsd: number };
type Extra = Price & { perPerson: boolean };

export function calculateJourneyPrice(journey: Price, extras: Extra[], guests: number) {
  const baseEgp = journey.priceEgp * guests;
  const baseUsd = journey.priceUsd * guests;
  const extrasEgp = extras.reduce((sum, extra) => sum + extra.priceEgp * (extra.perPerson ? guests : 1), 0);
  const extrasUsd = extras.reduce((sum, extra) => sum + extra.priceUsd * (extra.perPerson ? guests : 1), 0);
  return { baseEgp, baseUsd, extrasEgp, extrasUsd, totalEgp: baseEgp + extrasEgp, totalUsd: baseUsd + extrasUsd };
}
