"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CalendarDays, Check, ChevronDown, Minus, Plus } from "lucide-react";
import { useCurrency } from "@/components/currency-provider";
import { calculateJourneyPrice } from "@/lib/journey-price";
import { formatDate, formatPrice } from "@/lib/format";
import { CONTACT_MAILTO, WHATSAPP_URL } from "@/lib/contact";
import { isTravelDate, tomorrowInEgypt, tomorrowLocal } from "@/lib/travel-date";
import type { BookingReceipt } from "@/app/api/bookings/route";
import type { TourView } from "@/lib/tours";

const inputClass = "mt-1 block min-h-12 w-full min-w-0 rounded-md border border-gold/55 bg-cream px-3 py-2 text-base text-lapis focus:ring-2 focus:ring-gold";
const stepperClass = "grid size-12 shrink-0 place-items-center rounded-full border border-gold/70 disabled:opacity-40";
const dateWarning = "Bookings require at least 1 day advance notice. Please select tomorrow or a later date.";

function earliestBookingDate() {
  // Respect the guest’s local calendar and the booking desk’s Cairo cutoff.
  const local = tomorrowLocal();
  const cairo = tomorrowInEgypt();
  return local > cairo ? local : cairo;
}

export function BookingWidget({ tour, tomorrowISO }: { tour: TourView; tomorrowISO: string }) {
  const { currency } = useCurrency();
  const dateInput = useRef<HTMLInputElement>(null);
  const [tomorrowStr, setTomorrowStr] = useState(tomorrowISO);
  const [travelDate, setTravelDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<BookingReceipt | null>(null);
  useEffect(() => setTomorrowStr(earliestBookingDate()), []);

  function selectTravelDate(value: string) {
    const minimum = earliestBookingDate();
    setTomorrowStr(minimum);
    if (value && (!isTravelDate(value) || value < minimum)) {
      setTravelDate("");
      setDateError(dateWarning);
      return;
    }
    setTravelDate(value);
    setDateError("");
  }
  const maxGuests = Math.min(12, tour.maxGroup);
  const addOns = tour.addOns ?? [];
  const extras = addOns.filter(({ id }) => selected.includes(id));
  const { baseEgp, baseUsd, totalEgp, totalUsd } = calculateJourneyPrice(tour, extras, travelers);
  const prices = (egp: number, usd: number, prefix = "") => {
    const egpText = prefix + formatPrice(egp, usd, "EGP");
    const usdText = prefix + formatPrice(egp, usd, "USD");
    return currency === "EGP" ? `${egpText} / ${usdText}` : `${usdText} / ${egpText}`;
  };

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const minimum = earliestBookingDate();
    setTomorrowStr(minimum);
    if (!isTravelDate(travelDate) || travelDate < minimum) {
      setTravelDate("");
      setDateError(dateWarning);
      dateInput.current?.focus();
      return;
    }
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details, tourId: tour.id, travelDate, travelers, currency,
          addOnIds: selected, totalEgp, totalUsd,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not save your booking. Please try again.");
        return;
      }
      setReceipt(result.booking);
    } catch {
      setError("Could not reach the booking service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (receipt) return (
    <section className="print-area rounded-xl border border-gold bg-cream p-5 text-lapis" aria-live="polite">
      <h2 className="font-display text-2xl font-semibold">Booking received</h2>
      <p className="mt-3 rounded-md border border-gold/55 bg-sand/45 p-3 text-sm font-semibold leading-relaxed">
        Thank you! One of our Travel with Horus team members in Aswan will contact you shortly via WhatsApp or email to finalize your pickup details and confirm your itinerary.
      </p>
      <p className="mt-3 font-semibold">{receipt.reference}</p>
      <p className="mt-2 text-sm">{receipt.tourTitle} · {receipt.travelers} guests</p>
      {receipt.departureDate && <p className="mt-1 text-sm">{formatDate(receipt.departureDate)}</p>}
      <p className="mt-2 font-semibold">{prices(receipt.totalEgp, receipt.totalUsd)}</p>
      <div className="mt-2 flex flex-wrap gap-x-4 text-sm">
        <a href={WHATSAPP_URL} className="inline-flex min-h-12 items-center underline">WhatsApp us</a>
        <a href={CONTACT_MAILTO} className="inline-flex min-h-12 items-center underline">Email us</a>
      </div>
      <button type="button" onClick={() => window.print()} className="mt-2 min-h-12 underline">Print receipt</button>
    </section>
  );

  if (tour.priceEgp === 0 && tour.priceUsd === 0) return (
    <section className="rounded-xl border border-gold/65 bg-cream p-5">
      <h2 className="font-display text-xl font-semibold">Price on request</h2>
      <a href="/tailor-made" className="mt-2 inline-flex min-h-12 items-center underline">Request a quote</a>
    </section>
  );

  return (
    <form onSubmit={book} aria-label="Book this journey" className="rounded-xl border border-gold/65 bg-cream p-4 text-lapis shadow-sm sm:p-6">
      <h2 className="font-display text-2xl font-semibold">Book this journey</h2>
      <fieldset disabled={busy} className="mt-5 min-w-0 space-y-5 disabled:opacity-70">
        <section>
          <label htmlFor="travel-date" className="font-semibold">1. Pick Your Date</label>
          <div className="relative mt-2 flex min-h-[52px] items-center gap-2 rounded-md border border-gold bg-cream px-3 focus-within:ring-2 focus-within:ring-gold">
            <div aria-hidden="true" className="pointer-events-none flex w-full items-center gap-2">
              <CalendarDays size={19} className="shrink-0 text-terracotta" />
              <span className="flex-1 text-sm">{travelDate ? formatDate(travelDate) : "Tap to pick your travel date"}</span>
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-sand px-2 py-1 text-xs font-semibold">Select Date <ChevronDown size={12} /></span>
            </div>
            <input ref={dateInput} id="travel-date" type="date" required min={tomorrowStr} value={travelDate}
              aria-invalid={!!dateError} aria-describedby={dateError ? "travel-date-warning" : undefined}
              onChange={(event) => selectTravelDate(event.target.value)}
              onInvalid={(event) => {
                if (event.currentTarget.value) selectTravelDate(event.currentTarget.value);
                else setDateError(dateWarning);
              }}
              onFocus={() => setTomorrowStr(earliestBookingDate())}
              onClick={() => {
                dateInput.current?.focus();
                try { dateInput.current?.showPicker?.(); } catch { /* The native field remains the fallback. */ }
              }}
              className="absolute inset-0 size-full cursor-pointer text-base opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full" />
          </div>
          {dateError && <p id="travel-date-warning" role="alert" className="mt-2 text-sm font-semibold text-terracotta">{dateError}</p>}
        </section>
        <section className="border-t border-gold/35 pt-4">
          <h3 className="font-body font-semibold">2. Number of guests</h3>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">{formatPrice(tour.priceEgp, tour.priceUsd, currency)} per guest</span>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Remove guest" disabled={travelers <= 1}
                onClick={() => setTravelers((count) => count - 1)} className={stepperClass}><Minus size={16} /></button>
              <output aria-label="Number of guests" className="min-w-5 text-center tabular-nums">{travelers}</output>
              <button type="button" aria-label="Add guest" disabled={travelers >= maxGuests}
                onClick={() => setTravelers((count) => count + 1)} className={stepperClass}><Plus size={16} /></button>
            </div>
          </div>
        </section>
        <section className="border-t border-gold/35 pt-4">
          <h3 className="font-body font-semibold">3. Optional excursions</h3>
          {!addOns.length && <p className="mt-2 text-sm">This journey has no optional excursions.</p>}
          <div className="mt-2 space-y-2">
            {addOns.map((addOn) => {
              const checked = selected.includes(addOn.id);
              return (
                <label key={addOn.id} className={`relative flex min-h-12 cursor-pointer gap-3 rounded-md border p-3 focus-within:outline-2 focus-within:outline-gold ${checked ? "border-gold bg-sand/70" : "border-lapis/20"}`}>
                  <input type="checkbox" checked={checked} className="sr-only"
                    onChange={() => setSelected((current) => checked ? current.filter((id) => id !== addOn.id) : [...current, addOn.id])} />
                  <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded border border-gold">
                    {checked && <Check size={15} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{addOn.name}</span>
                    {addOn.description && <span className="mt-1 block text-xs">{addOn.description}</span>}
                    <span className="mt-2 inline-block rounded bg-sand px-2 py-1 text-xs font-semibold">
                      + {formatPrice(addOn.priceEgp, addOn.priceUsd, currency)} · {addOn.perPerson ? "per guest" : "per group"}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
        <section className="border-t border-gold/35 pt-4">
          <h3 className="mb-3 font-body font-semibold">4. Guest details</h3>
          <div className="grid gap-3">
            <label className="text-sm">Full name<input className={inputClass} name="fullName" autoComplete="name" required minLength={2} maxLength={100} /></label>
            <label className="text-sm">Email<input className={inputClass} name="email" type="email" autoComplete="email" required maxLength={160} /></label>
            <label className="text-sm">WhatsApp / Phone<input className={inputClass} name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
            <label className="text-sm">Pickup hotel / flight note (optional)<textarea className={inputClass} name="notes" rows={2} maxLength={800} /></label>
          </div>
          <dl aria-live="polite" className="mt-4 space-y-2 rounded-md border border-gold/60 bg-sand/35 p-3 text-sm">
            <div className="flex flex-wrap justify-between gap-x-2"><dt>Base Journey ({travelers} {travelers === 1 ? "guest" : "guests"})</dt><dd>{prices(baseEgp, baseUsd)}</dd></div>
            {extras.map((extra) => {
              const quantity = extra.perPerson ? travelers : 1;
              return <div key={extra.id} className="flex flex-wrap justify-between gap-x-2"><dt>{extra.name}</dt><dd>{prices(extra.priceEgp * quantity, extra.priceUsd * quantity, "+ ")}</dd></div>;
            })}
            <div className="flex flex-wrap justify-between gap-x-2 border-t border-gold/45 pt-2 font-display font-bold">
              <dt>Final Total</dt><dd>{prices(totalEgp, totalUsd)}</dd>
            </div>
          </dl>
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-terracotta">{error}</p>}
          <button type="submit" className="mt-3 min-h-12 w-full rounded-md bg-terracotta px-4 py-2 font-bold text-cream hover:bg-lapis">
            {busy ? "Sending booking…" : "Confirm Booking"}
          </button>
        </section>
      </fieldset>
    </form>
  );
}
