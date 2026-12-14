"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  Loader2,
  Search,
  Users,
  X,
} from "lucide-react";
import { NubianTrim } from "@/components/nubian-trim";
import { WHATSAPP_URL } from "@/lib/contact";

type LookupResult = {
  reference: string;
  status: string;
  createdAt: string;
  fullName: string;
  travelers: number;
  notes: string | null;
  addOns: { name: string; priceEgp: number; priceUsd: number }[];
  totalEgp: number;
  totalUsd: number;
  tour: { title: string; slug: string; heroImage: string; category: string };
  departure: { date: string; status: string; seats: number } | null;
};

const statusStyles: Record<string, string> = {
  pending: "border-gold bg-gold/20 text-[#8a6413]",
  confirmed: "border-lapis bg-lapis text-cream",
  completed: "border-[#2f7d62] bg-[#2f7d62] text-cream",
  cancelled: "border-lapis/20 bg-lapis/10 text-lapis/55",
};

const statusCopy: Record<string, string> = {
  pending: "Our concierge is checking your dates. You will hear from us within the hour.",
  confirmed: "Your journey is confirmed. Keep this reference for arrival day.",
  completed: "Thank you for travelling with Horus. We hope the Nile stays with you.",
  cancelled: "This booking was cancelled. Contact us and we will help you rebook.",
};

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function BookingLookupButton({
  tone = "dark",
  variant = "nav",
}: {
  tone?: "light" | "dark";
  variant?: "nav" | "menu";
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const openModal = () => {
    setOpen(true);
    setError(null);
  };

  const lookup = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const reference = code.trim().toUpperCase();
    if (!/^TWH-\d{4}-[A-Z0-9]{4}$/.test(reference)) {
      setError("A reference looks like TWH-2026-AB12.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(reference)}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "Could not find that booking.");
        setResult(null);
        return;
      }
      setResult(data.booking as LookupResult);
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={
          variant === "menu"
            ? "flex min-h-11 w-full items-center gap-2 border-b border-gold/45 py-2 text-left font-display text-base text-lapis"
            : `hidden min-h-11 items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] uppercase transition-colors lg:inline-flex ${
                tone === "light"
                  ? "text-cream/85 hover:text-gold"
                  : "text-lapis/75 hover:text-terracotta"
              }`
        }
      >
        <Search size={variant === "menu" ? 16 : 12} /> Track booking
      </button>

      {typeof document !== "undefined" && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-lapis/95 px-4 py-10 sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-label="Check my booking"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-sm border border-gold/40 bg-cream shadow-2xl"
            >
              <NubianTrim className="px-5 pt-4 text-terracotta" />

              <div className="flex items-start justify-between gap-3 px-6 pt-4">
                <div>
                  <span className="text-[9px] font-bold tracking-[0.3em] text-terracotta uppercase">
                    Travel with Horus
                  </span>
                  <h2 className="mt-1 font-display text-[21px] leading-tight font-semibold text-lapis">
                    Check my booking
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-lapis/20 text-lapis/60 transition-colors hover:border-terracotta hover:text-terracotta"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="px-6 pt-4 pb-6">
                <form onSubmit={lookup} className="space-y-2.5">
                  <label
                    htmlFor="booking-reference"
                    className="text-[9px] font-bold tracking-[0.24em] text-lapis/50 uppercase"
                  >
                    Booking reference
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="booking-reference"
                      value={code}
                      onChange={(event) => {
                        setCode(event.target.value.toUpperCase());
                        setError(null);
                        setResult(null);
                      }}
                      placeholder="TWH-2026-AB12"
                      autoComplete="off"
                      autoFocus
                      className="w-full rounded-sm border border-lapis/15 bg-sand/40 px-3.5 py-2.5 font-display text-[14px] tracking-[0.08em] text-lapis uppercase outline-none placeholder:tracking-normal placeholder:text-lapis/25 focus:border-gold focus:ring-2 focus:ring-gold/20"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="flex shrink-0 items-center justify-center gap-1.5 rounded-sm bg-terracotta px-4 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
                    >
                      {busy ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
                      Find
                    </button>
                  </div>
                  {error && (
                    <p
                      role="alert"
                      className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-[11px] text-terracotta"
                    >
                      {error}
                    </p>
                  )}
                </form>

                <AnimatePresence mode="wait">
                  {result && (
                    <motion.div
                      key={result.reference}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-4 rounded-sm border border-gold/40 bg-sand/30 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[14px] font-semibold tracking-[0.06em] text-terracotta">
                          {result.reference}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[8px] font-bold tracking-[0.12em] uppercase ${
                            statusStyles[result.status] ?? statusStyles.pending
                          }`}
                        >
                          {result.status}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-[16px] leading-tight font-semibold text-lapis">
                        {result.tour.title}
                      </h3>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-[11.5px] text-lapis/60">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={11} className="text-gold" />
                          {result.departure ? dateLabel(result.departure.date) : "Date to confirm"}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users size={11} className="text-gold" />
                          {result.travelers} traveller{result.travelers > 1 ? "s" : ""}
                        </span>
                      </div>

                      {result.addOns.length > 0 && (
                        <p className="mt-2 text-[11px] text-lapis/50">
                          Extras: {result.addOns.map((addOn) => addOn.name).join(", ")}
                        </p>
                      )}

                      <div className="mt-3 flex items-baseline justify-between border-t border-gold/40 pt-2.5">
                        <span className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                          Total
                        </span>
                        <span className="text-right">
                          <span className="block font-display text-[17px] font-semibold text-lapis">
                            {new Intl.NumberFormat("en-US").format(result.totalEgp)} EGP
                          </span>
                          <span className="text-[11px] text-lapis/45">
                            ${new Intl.NumberFormat("en-US").format(result.totalUsd)} USD
                          </span>
                        </span>
                      </div>

                      <p className="mt-3 flex items-start gap-1.5 rounded-sm bg-cream px-3 py-2 text-[11px] leading-relaxed text-lapis/60">
                        <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-gold" />
                        {statusCopy[result.status] ?? "Contact our concierge for an update."}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="mt-4 text-[10.5px] leading-relaxed text-lapis/40">
                  Your reference is in the confirmation receipt we sent. Questions? Message our
                  Aswan concierge <a href={WHATSAPP_URL} className="font-semibold text-lapis underline">on WhatsApp</a>.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </>
  );
}
