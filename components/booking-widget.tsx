"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useCurrency } from "@/components/currency-provider";
import { LogoMark } from "@/components/logo";
import { WHATSAPP_NUMBER } from "@/components/whatsapp-button";
import { DEPARTURE_LABELS, formatDate, formatPrice } from "@/lib/format";
import type { TourView } from "@/lib/tours";

type Receipt = {
  id: string;
  reference: string;
  status: string;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  notes: string | null;
  addOns: { id: string; name: string; priceEgp: number; priceUsd: number }[];
  totalEgp: number;
  totalUsd: number;
  createdAt: string;
  tourTitle: string;
  tourSlug: string;
  departureDate: string | null;
  currency: "EGP" | "USD";
};

const steps = [
  { id: 1, label: "Dates" },
  { id: 2, label: "Extras" },
  { id: 3, label: "Details" },
] as const;

const inputClass =
  "w-full rounded-sm border border-lapis/15 bg-cream px-3.5 py-2.5 text-[13px] text-lapis outline-none transition-colors placeholder:text-lapis/35 focus:border-gold focus:ring-2 focus:ring-gold/20";

export function BookingWidget({ tour }: { tour: TourView }) {
  const router = useRouter();
  const { currency } = useCurrency();
  const addOns = tour.addOns ?? [];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [departureId, setDepartureId] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const selectedDeparture = tour.departures.find((d) => d.id === departureId);
  const seatCap = selectedDeparture ? Math.max(1, selectedDeparture.seats) : tour.maxGroup;
  const maxTravelers = Math.min(tour.maxGroup, seatCap);

  const selectedAddOns = useMemo(
    () => addOns.filter((addOn) => addOnIds.includes(addOn.id)),
    [addOns, addOnIds],
  );

  const baseEgp = tour.priceEgp * travelers;
  const baseUsd = tour.priceUsd * travelers;
  const extrasEgp = selectedAddOns.reduce((sum, a) => sum + a.priceEgp, 0) * travelers;
  const extrasUsd = selectedAddOns.reduce((sum, a) => sum + a.priceUsd, 0) * travelers;
  const totalEgp = baseEgp + extrasEgp;
  const totalUsd = baseUsd + extrasUsd;
  const other = currency === "EGP" ? "USD" : "EGP";

  const chooseDeparture = (id: string, seats: number) => {
    setDepartureId(id);
    setError(null);
    setTravelers((current) => Math.min(current, Math.max(1, Math.min(tour.maxGroup, seats))));
  };

  const toggleAddOn = (id: string) =>
    setAddOnIds((current) =>
      current.includes(id) ? current.filter((a) => a !== id) : [...current, id],
    );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!departureId) {
      setStep(1);
      setError("Choose a departure date first.");
      return;
    }
    if (form.fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 6) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourId: tour.id,
          departureId,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          travelers,
          addOnIds,
          currency,
          notes: form.notes.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "Reservation failed. Try again.");
        if (response.status === 409) router.refresh();
        return;
      }

      setReceipt(data.booking as Receipt);
      router.refresh();
    } catch {
      setError("Network problem. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = receipt
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hello Horus, my booking reference is ${receipt.reference} for "${receipt.tourTitle}"${
          receipt.departureDate ? ` on ${formatDate(receipt.departureDate)}` : ""
        }, ${receipt.travelers} traveller(s). Please confirm my reservation.`,
      )}`
    : "";

  return (
    <div className="rounded-sm border border-gold/40 bg-sand/50">
      <AnimatePresence mode="wait" initial={false}>
        {receipt ? (
          <motion.div
            key="receipt"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="print-area p-6 sm:p-7"
          >
            <div className="flex items-center gap-3 border-b border-gold/40 pb-5">
              <LogoMark size="sm" emblem zoom={1.25} />
              <div>
                <p className="text-[9px] font-bold tracking-[0.3em] text-terracotta uppercase">
                  Travel with Horus
                </p>
                <p className="mt-0.5 font-display text-[13px] tracking-[0.1em] text-lapis uppercase">
                  Reservation receipt
                </p>
              </div>
            </div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 18 }}
              className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-terracotta text-cream"
            >
              <CheckCircle2 size={24} />
            </motion.div>

            <h3 className="mt-4 font-display text-[22px] leading-tight font-semibold text-lapis">
              You are on the list.
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-lapis/60">
              Our Aswani concierge will confirm by email within the hour. Keep this reference.
            </p>

            <div className="mt-5 rounded-sm border border-dashed border-gold bg-cream px-4 py-3">
              <p className="text-[9px] font-bold tracking-[0.28em] text-lapis/45 uppercase">
                Booking reference
              </p>
              <p className="mt-1 font-display text-[22px] font-semibold tracking-[0.08em] text-terracotta">
                {receipt.reference}
              </p>
            </div>

            <dl className="mt-5 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-lapis/50">Journey</dt>
                <dd className="text-right font-medium text-lapis">{receipt.tourTitle}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-lapis/50">Departure</dt>
                <dd className="text-right font-medium text-lapis">
                  {receipt.departureDate ? formatDate(receipt.departureDate) : "To be confirmed"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-lapis/50">Travellers</dt>
                <dd className="text-right font-medium text-lapis">{receipt.travelers}</dd>
              </div>
              {receipt.addOns.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-lapis/50">Add-ons</dt>
                  <dd className="text-right font-medium text-lapis">
                    {receipt.addOns.map((a) => a.name).join(", ")}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-lapis/50">Status</dt>
                <dd className="text-right font-medium text-lapis capitalize">{receipt.status}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-gold/40 pt-3">
                <dt className="text-[10px] font-bold tracking-[0.22em] text-lapis/55 uppercase">
                  Total paid on arrival
                </dt>
                <dd className="text-right font-display text-[19px] font-semibold text-terracotta">
                  {formatPrice(receipt.totalEgp, receipt.totalUsd, currency)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2 print:hidden">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#25D366] px-4 py-3 text-[10px] font-bold tracking-[0.18em] text-white uppercase transition-opacity hover:opacity-90"
              >
                <MessageCircle size={15} />
                Send details via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-lapis/25 px-4 py-3 text-[10px] font-bold tracking-[0.18em] text-lapis uppercase transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <Printer size={14} />
                Print or save as PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setStep(1);
                  setAddOnIds([]);
                  setTravelers(1);
                  setForm({ fullName: "", email: "", phone: "", notes: "" });
                }}
                className="w-full py-2 text-[10px] font-semibold tracking-[0.18em] text-lapis/50 uppercase transition-colors hover:text-lapis"
              >
                Make another reservation
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[9px] font-bold tracking-[0.3em] text-lapis/50 uppercase">
                  From / person
                </span>
                <div className="mt-1 font-display text-[28px] leading-none font-semibold text-terracotta">
                  {formatPrice(tour.priceEgp, tour.priceUsd, currency)}
                </div>
                <p className="mt-1.5 text-[11px] text-lapis/50">Twin share · all fees included</p>
              </div>
              <span className="rounded-full bg-cream/80 px-2.5 py-1 text-[10px] font-bold text-lapis">
                ★ {tour.rating.toFixed(1)}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-1.5">
              {steps.map((item, i) => (
                <div key={item.id} className="flex flex-1 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (item.id < step) setStep(item.id);
                    }}
                    disabled={item.id >= step}
                    className={`flex items-center gap-1.5 text-[8.5px] font-bold tracking-[0.16em] uppercase transition-colors ${
                      step === item.id
                        ? "text-terracotta"
                        : step > item.id
                          ? "text-lapis/70 hover:text-lapis"
                          : "text-lapis/35"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border text-[9px] ${
                        step === item.id
                          ? "border-terracotta bg-terracotta text-cream"
                          : step > item.id
                            ? "border-lapis bg-lapis text-cream"
                            : "border-lapis/25 text-lapis/40"
                      }`}
                    >
                      {step > item.id ? <Check size={10} /> : item.id}
                    </span>
                    {item.label}
                  </button>
                  {i < steps.length - 1 && <span className="h-px flex-1 bg-lapis/15" />}
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-gold/40 pt-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  {step === 1 && (
                    <div>
                      <h3 className="flex items-center gap-2 text-[9px] font-bold tracking-[0.26em] text-lapis/60 uppercase">
                        <CalendarDays size={12} className="text-gold" /> Choose a departure
                      </h3>
                      <div className="mt-3 space-y-2">
                        {tour.departures.map((departure) => {
                          const soldOut = departure.status === "soldout" || departure.seats < 1;
                          const selected = departure.id === departureId;
                          return (
                            <button
                              key={departure.id}
                              type="button"
                              disabled={soldOut}
                              onClick={() => chooseDeparture(departure.id, departure.seats)}
                              aria-pressed={selected}
                              className={`flex w-full items-center justify-between gap-2 rounded-sm border px-3 py-2.5 text-left transition-all ${
                                soldOut
                                  ? "cursor-not-allowed border-lapis/10 bg-lapis/5 opacity-55"
                                  : selected
                                    ? "border-terracotta bg-cream shadow-[0_6px_20px_-14px_rgba(200,90,50,0.9)]"
                                    : "border-lapis/12 bg-cream/60 hover:border-gold"
                              }`}
                            >
                              <span>
                                <span className="block text-[12.5px] font-semibold text-lapis">
                                  {formatDate(departure.date)}
                                </span>
                                <span className="mt-0.5 flex items-center gap-1 text-[10px] text-lapis/50">
                                  <Users size={10} />
                                  {soldOut ? "Fully booked" : `${departure.seats} seats left`}
                                </span>
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[8px] font-bold tracking-[0.1em] uppercase ${
                                  departure.status === "available"
                                    ? "bg-lapis text-cream"
                                    : departure.status === "limited"
                                      ? "bg-gold text-lapis"
                                      : "bg-lapis/15 text-lapis/50"
                                }`}
                              >
                                {DEPARTURE_LABELS[departure.status] ?? departure.status}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-sm border border-lapis/12 bg-cream/60 px-3 py-2.5">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-lapis/65">
                          <Users size={12} className="text-gold" /> Travellers
                        </span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                            disabled={travelers <= 1}
                            aria-label="One fewer traveller"
                            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-lapis/25 text-lapis transition-colors hover:border-terracotta hover:text-terracotta disabled:opacity-30"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-5 text-center font-display text-[15px] font-semibold text-lapis">
                            {travelers}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTravelers((n) => Math.min(maxTravelers, n + 1))}
                            disabled={travelers >= maxTravelers}
                            aria-label="One more traveller"
                            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-lapis/25 text-lapis transition-colors hover:border-terracotta hover:text-terracotta disabled:opacity-30"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      {selectedDeparture && (
                        <p className="mt-2 text-[10.5px] text-lapis/45">
                          Max {maxTravelers} travellers for this date.
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (!departureId) {
                            setError("Choose a departure date to continue.");
                            return;
                          }
                          setError(null);
                          setStep(2);
                        }}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm bg-terracotta px-5 py-3 text-[10.5px] font-bold tracking-[0.2em] text-cream uppercase transition-colors hover:bg-lapis"
                      >
                        Continue to extras <ArrowRight size={14} />
                      </button>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <h3 className="text-[9px] font-bold tracking-[0.26em] text-lapis/60 uppercase">
                        Optional add-ons
                      </h3>
                      <p className="mt-1.5 text-[11.5px] text-lapis/50">
                        Priced per traveller, added to both totals.
                      </p>
                      <div className="mt-3 space-y-2">
                        {addOns.length === 0 && (
                          <p className="rounded-sm border border-lapis/12 bg-cream/60 px-3 py-3 text-[12px] text-lapis/55">
                            This journey has no optional extras.
                          </p>
                        )}
                        {addOns.map((addOn) => {
                          const checked = addOnIds.includes(addOn.id);
                          return (
                            <label
                              key={addOn.id}
                              className={`flex cursor-pointer items-start gap-3 rounded-sm border px-3 py-3 transition-colors ${
                                checked
                                  ? "border-terracotta bg-cream"
                                  : "border-lapis/12 bg-cream/60 hover:border-gold"
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                                  checked ? "border-terracotta bg-terracotta" : "border-lapis/30"
                                }`}
                              >
                                {checked && <Check size={11} className="text-cream" />}
                              </span>
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={checked}
                                onChange={() => toggleAddOn(addOn.id)}
                              />
                              <span className="flex-1">
                                <span className="block text-[12.5px] font-semibold text-lapis">
                                  {addOn.name}
                                </span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-lapis/50">
                                  {addOn.description}
                                </span>
                              </span>
                              <span className="shrink-0 text-right text-[11.5px] font-semibold text-terracotta">
                                {formatPrice(addOn.priceEgp, addOn.priceUsd, currency)}
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="flex items-center justify-center gap-1.5 rounded-sm border border-lapis/25 px-4 py-3 text-[10px] font-bold tracking-[0.18em] text-lapis uppercase transition-colors hover:border-terracotta hover:text-terracotta"
                        >
                          <ArrowLeft size={13} /> Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-terracotta px-5 py-3 text-[10.5px] font-bold tracking-[0.2em] text-cream uppercase transition-colors hover:bg-lapis"
                        >
                          Traveller details <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <form onSubmit={submit} className="space-y-2.5">
                      <h3 className="text-[9px] font-bold tracking-[0.26em] text-lapis/60 uppercase">
                        Traveller details
                      </h3>
                      <input
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Full name"
                        autoComplete="name"
                        aria-label="Full name"
                        className={inputClass}
                      />
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="Email address"
                        autoComplete="email"
                        aria-label="Email address"
                        className={inputClass}
                      />
                      <input
                        required
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="Phone / WhatsApp"
                        autoComplete="tel"
                        aria-label="Phone number"
                        className={inputClass}
                      />
                      <textarea
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Dietary needs, hotel pickup, anything we should know"
                        aria-label="Notes"
                        rows={3}
                        className={`${inputClass} resize-none`}
                      />

                      <div className="rounded-sm border border-gold/40 bg-cream/70 p-3.5 text-[11.5px]">
                        {selectedDeparture && (
                          <div className="mb-2 flex items-center gap-1.5 text-lapis/60">
                            <CalendarDays size={11} className="text-gold" />
                            {formatDate(selectedDeparture.date)} · {travelers} traveller
                            {travelers > 1 ? "s" : ""}
                          </div>
                        )}
                        <button
                          type="submit"
                          disabled={submitting}
                          className="mt-1 flex w-full items-center justify-center gap-2 rounded-sm bg-lapis px-4 py-3 text-[10.5px] font-bold tracking-[0.2em] text-cream uppercase transition-colors hover:bg-terracotta disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {submitting ? (
                            <>
                              <Loader2 size={14} className="animate-spin" /> Reserving…
                            </>
                          ) : (
                            <>
                              <ShieldCheck size={14} /> Confirm reservation
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="mt-2 flex w-full items-center justify-center gap-1 py-1 text-[9px] font-bold tracking-[0.18em] text-lapis/45 uppercase hover:text-lapis"
                        >
                          <ArrowLeft size={11} /> Back to extras
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              </AnimatePresence>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 overflow-hidden rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-[11px] text-terracotta"
                    role="alert"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-5 border-t border-gold/40 pt-4">
              <dl className="space-y-1.5 text-[11.5px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-lapis/55">
                    {formatPrice(tour.priceEgp, tour.priceUsd, currency)} × {travelers}
                  </dt>
                  <dd className="text-lapis/80">{formatPrice(baseEgp, baseUsd, currency)}</dd>
                </div>
                {selectedAddOns.map((addOn) => (
                  <div key={addOn.id} className="flex justify-between gap-2">
                    <dt className="text-lapis/55">
                      {addOn.name} × {travelers}
                    </dt>
                    <dd className="text-lapis/80">
                      {formatPrice(addOn.priceEgp * travelers, addOn.priceUsd * travelers, currency)}
                    </dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-2 border-t border-gold/30 pt-2">
                  <dt className="text-[9px] font-bold tracking-[0.22em] text-lapis/60 uppercase">
                    Total
                  </dt>
                  <dd className="font-display text-[21px] font-semibold text-terracotta">
                    {formatPrice(totalEgp, totalUsd, currency)}
                  </dd>
                </div>
              </dl>
              <p className="mt-1 text-right text-[10px] text-lapis/40">
                ≈ {formatPrice(totalEgp, totalUsd, other)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
