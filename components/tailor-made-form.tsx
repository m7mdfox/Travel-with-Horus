"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Loader2,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/components/whatsapp-button";
import {
  ACCOMMODATION_META,
  ACCOMMODATION_TIERS,
  INTEREST_META,
  INTERESTS,
  type AccommodationTier,
  type Interest,
} from "@/lib/inquiry";

type Receipt = {
  reference: string;
  fullName: string;
  preferredDates: string;
  durationDays: number;
  travelers: number;
  interests: string[];
  accommodationTier: string;
};

const DURATIONS = [3, 4, 5, 7, 10, 14];

const fieldClass =
  "w-full rounded-sm border border-lapis/20 bg-cream px-4 py-3 text-[13.5px] text-lapis outline-none transition-colors placeholder:text-lapis/35 focus:border-gold focus:ring-2 focus:ring-gold/20";

const labelClass =
  "mb-2 block text-[9.5px] font-bold tracking-[0.26em] text-lapis/50 uppercase";

function buildMonths() {
  const months: string[] = [];
  const base = new Date();
  base.setDate(1);
  for (let i = 0; i < 15; i += 1) {
    const date = new Date(base.getFullYear(), base.getMonth() + i, 1);
    months.push(
      new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(date),
    );
  }
  return months;
}

export function TailorMadeForm() {
  const months = useMemo(buildMonths, []);
  const cardRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [preferredDates, setPreferredDates] = useState(months[1] ?? "");
  const [durationDays, setDurationDays] = useState(5);
  const [interests, setInterests] = useState<Interest[]>(["dahabiya"]);
  const [accommodationTier, setAccommodationTier] = useState<AccommodationTier>("boutique");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const toggleInterest = (value: Interest) => {
    setInterests((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (interests.length === 0) {
      setError("Choose at least one region or experience.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          travelers,
          preferredDates,
          durationDays,
          interests,
          accommodationTier,
          notes,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "Could not send the inquiry.");
        return;
      }
      setReceipt({
        reference: data.inquiry.reference,
        fullName: data.inquiry.fullName,
        preferredDates: data.inquiry.preferredDates,
        durationDays: data.inquiry.durationDays,
        travelers: data.inquiry.travelers,
        interests: data.inquiry.interests,
        accommodationTier: data.inquiry.accommodationTier,
      });
      window.setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setReceipt(null);
    setNotes("");
    setError(null);
  };

  if (receipt) {
    const interestLabels = receipt.interests
      .map((value) => INTEREST_META[value as Interest]?.label ?? value)
      .join(" · ");
    const tierLabel =
      ACCOMMODATION_META[receipt.accommodationTier as AccommodationTier]?.label ??
      receipt.accommodationTier;
    const whatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hello Horus, I just sent a tailor-made inquiry (${receipt.reference}). ` +
        `${receipt.travelers} traveller${receipt.travelers === 1 ? "" : "s"}, ` +
        `${receipt.durationDays} days, ${receipt.preferredDates}. ` +
        `Interests: ${interestLabels}. Stay: ${tierLabel}.`,
    )}`;

    return (
      <div ref={cardRef} className="scroll-mt-28">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-sm border border-gold/50 bg-cream p-6 shadow-[0_30px_80px_-60px_rgba(30,77,123,0.9)] sm:p-9"
        >
          <div className="nubian-trim absolute inset-x-0 top-0 h-3" />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2f7d62] text-cream">
              <Check size={18} />
            </span>
            <div>
              <p className="text-[9.5px] font-bold tracking-[0.3em] text-terracotta uppercase">
                Inquiry received
              </p>
              <h2 className="font-display text-[26px] leading-tight font-semibold text-lapis">
                Thank you, {receipt.fullName.split(" ")[0]}.
              </h2>
            </div>
          </div>

          <p className="mt-4 text-[13.5px] leading-relaxed text-lapis/70">
            Horus has your request. He will reply within 24 hours with a private proposal, a
            dahabiya cabin plan and a clear price in EGP and USD.
          </p>

          <div className="mt-6 rounded-sm border border-gold/40 bg-sand/40 p-5">
            <p className="text-[9px] font-bold tracking-[0.28em] text-lapis/50 uppercase">
              Your reference
            </p>
            <p className="mt-1 font-display text-[26px] font-semibold tracking-[0.08em] text-terracotta">
              {receipt.reference}
            </p>
            <dl className="mt-4 grid gap-2 border-t border-gold/40 pt-4 text-[12.5px] text-lapis/70 sm:grid-cols-2">
              <div>
                <dt className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                  When
                </dt>
                <dd>{receipt.preferredDates}</dd>
              </div>
              <div>
                <dt className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                  Length
                </dt>
                <dd>{receipt.durationDays} days</dd>
              </div>
              <div>
                <dt className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                  Travellers
                </dt>
                <dd>{receipt.travelers}</dd>
              </div>
              <div>
                <dt className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                  Interests
                </dt>
                <dd>{interestLabels}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                  Stay
                </dt>
                <dd>{tierLabel}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-[10.5px] font-bold tracking-[0.18em] text-white uppercase transition-opacity hover:opacity-90"
            >
              <MessageCircle size={14} /> Send to Horus on WhatsApp
            </a>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-full border border-lapis/25 px-5 py-3 text-[10.5px] font-bold tracking-[0.18em] text-lapis uppercase transition-colors hover:border-terracotta hover:text-terracotta"
            >
              Plan another journey
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="relative overflow-hidden rounded-sm border border-gold/45 bg-cream p-5 shadow-[0_30px_80px_-60px_rgba(30,77,123,0.9)] sm:p-8"
    >
      <div className="nubian-trim absolute inset-x-0 top-0 h-3" />

      <div className="mt-3 grid gap-5 pt-2 sm:grid-cols-2">
        <div>
          <label htmlFor="tm-name" className={labelClass}>
            Full name
          </label>
          <input
            id="tm-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            minLength={2}
            maxLength={100}
            placeholder="Amelia Hart"
            autoComplete="name"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="tm-email" className={labelClass}>
            Email
          </label>
          <input
            id="tm-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder="you@email.com"
            autoComplete="email"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="tm-phone" className={labelClass}>
            Phone / WhatsApp
          </label>
          <input
            id="tm-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
            placeholder="+44 7700 900123"
            autoComplete="tel"
            className={fieldClass}
          />
        </div>
        <div>
          <span className={labelClass}>Travellers</span>
          <div className="flex items-center gap-2 rounded-sm border border-lapis/20 bg-cream px-2 py-1.5">
            <Users size={14} className="ml-2 text-gold" />
            <button
              type="button"
              onClick={() => setTravelers((value) => Math.max(1, value - 1))}
              aria-label="One traveller less"
              className="h-8 w-8 rounded-full border border-lapis/20 text-[15px] leading-none text-lapis transition-colors hover:border-terracotta hover:text-terracotta"
            >
              −
            </button>
            <span
              aria-live="polite"
              className="min-w-8 text-center font-display text-[16px] font-semibold text-lapis"
            >
              {travelers}
            </span>
            <button
              type="button"
              onClick={() => setTravelers((value) => Math.min(30, value + 1))}
              aria-label="One traveller more"
              className="h-8 w-8 rounded-full border border-lapis/20 text-[15px] leading-none text-lapis transition-colors hover:border-terracotta hover:text-terracotta"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="tm-month" className={labelClass}>
            Travel month
          </label>
          <select
            id="tm-month"
            value={preferredDates}
            onChange={(event) => setPreferredDates(event.target.value)}
            className={fieldClass}
          >
            {months.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
            <option value="Flexible — tell me the best time">Flexible — tell me the best time</option>
          </select>
        </div>
        <div>
          <span className={labelClass}>Journey length</span>
          <div className="flex flex-wrap gap-1.5">
            {DURATIONS.map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDurationDays(days)}
                aria-pressed={durationDays === days}
                className={`rounded-full border px-3 py-2 text-[10.5px] font-bold tracking-[0.1em] uppercase transition-colors ${
                  durationDays === days
                    ? "border-terracotta bg-terracotta text-cream"
                    : "border-lapis/20 text-lapis/60 hover:border-gold hover:text-lapis"
                }`}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>
      </div>

      <fieldset className="mt-8">
        <legend className={labelClass}>What draws you to the Nile? (choose more than one)</legend>
        <div className="mt-1 grid gap-2.5 sm:grid-cols-2">
          {INTERESTS.map((value) => {
            const meta = INTEREST_META[value];
            const active = interests.includes(value);
            return (
              <button
                key={value}
                type="button"
                onClick={() => toggleInterest(value)}
                aria-pressed={active}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-sm border p-2.5 text-left transition-all ${
                  active
                    ? "border-terracotta bg-terracotta/8 shadow-[inset_0_0_0_1px_rgba(200,90,50,0.35)]"
                    : "border-lapis/15 hover:border-gold"
                }`}
              >
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={meta.image}
                    alt=""
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-700 ${
                      active ? "scale-105" : "group-hover:scale-105"
                    }`}
                  />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[14px] font-semibold text-lapis">
                    {meta.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-lapis/55">
                    {meta.description}
                  </span>
                </span>
                <span
                  className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? "border-terracotta bg-terracotta text-cream"
                      : "border-lapis/20 bg-cream text-transparent"
                  }`}
                >
                  <Check size={11} />
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <legend className={labelClass}>Accommodation style</legend>
        <div className="mt-1 grid gap-2.5 sm:grid-cols-3">
          {ACCOMMODATION_TIERS.map((value) => {
            const meta = ACCOMMODATION_META[value];
            const active = accommodationTier === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setAccommodationTier(value)}
                aria-pressed={active}
                className={`rounded-sm border px-3.5 py-3 text-left transition-colors ${
                  active
                    ? "border-lapis bg-lapis text-cream"
                    : "border-lapis/15 text-lapis hover:border-gold"
                }`}
              >
                <span className="block text-[12px] font-bold tracking-[0.06em]">
                  {meta.label}
                </span>
                <span
                  className={`mt-1 block text-[10.5px] leading-snug ${
                    active ? "text-cream/70" : "text-lapis/50"
                  }`}
                >
                  {meta.description}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-7">
        <label htmlFor="tm-notes" className={labelClass}>
          Anything else? (optional)
        </label>
        <textarea
          id="tm-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          maxLength={1200}
          placeholder="A birthday on deck, a child who loves birds, a slow pace, a photographer…"
          className={`${fieldClass} resize-none`}
        />
      </div>

      {error && (
        <p className="mt-4 rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-[12.5px] text-terracotta">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-[11px] text-lapis/50">
          <Sparkles size={13} className="text-gold" />
          No payment now. A private proposal within 24 hours.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-7 py-3.5 text-[11px] font-bold tracking-[0.2em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Sending…
            </>
          ) : (
            <>
              Request my journey
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
