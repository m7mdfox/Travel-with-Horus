"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Search, SlidersHorizontal, X } from "lucide-react";
import { TourCard } from "@/components/tour-card";
import { NubianBand } from "@/components/nubian-trim";
import { CATEGORY_META, DEPARTURE_LABELS } from "@/lib/format";
import type { TourView } from "@/lib/tours";

export type ExplorerState = {
  category: string;
  duration: string;
  date: string;
  q: string;
  sort: string;
};

const durations = [
  { value: "all", label: "Any length" },
  { value: "short", label: "2 – 3 days" },
  { value: "mid", label: "4 – 5 days" },
  { value: "long", label: "6+ days" },
];

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "duration", label: "Duration" },
];

const ease = [0.16, 1, 0.3, 1] as const;

export function ToursExplorer({ tours, initial }: { tours: TourView[]; initial: ExplorerState }) {
  const [state, setState] = useState<ExplorerState>(initial);

  const update = (patch: Partial<ExplorerState>) =>
    setState((current) => ({ ...current, ...patch }));

  // Keep the URL shareable without a server round-trip.
  useEffect(() => {
    const params = new URLSearchParams();
    if (state.category !== "all") params.set("category", state.category);
    if (state.duration !== "all") params.set("duration", state.duration);
    if (state.date) params.set("date", state.date);
    if (state.q) params.set("q", state.q);
    if (state.sort !== "featured") params.set("sort", state.sort);
    const query = params.toString();
    window.history.replaceState(null, "", `/tours${query ? `?${query}` : ""}`);
  }, [state]);

  const results = useMemo(() => {
    const keyword = state.q.trim().toLowerCase();
    const targetDate = state.date ? new Date(state.date) : null;

    const filtered = tours.filter((tour) => {
      if (state.category !== "all" && tour.category !== state.category) return false;

      if (state.duration === "short" && tour.durationDays > 3) return false;
      if (state.duration === "mid" && (tour.durationDays < 4 || tour.durationDays > 5)) return false;
      if (state.duration === "long" && tour.durationDays < 6) return false;

      if (targetDate && !Number.isNaN(targetDate.getTime())) {
        const hasSeats = tour.departures.some(
          (d) => new Date(d.date) >= targetDate && d.status !== "soldout",
        );
        if (!hasSeats) return false;
      }

      if (keyword) {
        const haystack = [
          tour.title,
          tour.summary,
          tour.tagline,
          tour.category,
          ...tour.highlights,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (state.sort === "price-asc") sorted.sort((a, b) => a.priceEgp - b.priceEgp);
    else if (state.sort === "duration") sorted.sort((a, b) => a.durationDays - b.durationDays);
    else
      sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) || b.rating - a.rating || a.priceEgp - b.priceEgp,
      );

    return sorted;
  }, [tours, state]);

  const meta = state.category !== "all" ? CATEGORY_META[state.category] : null;
  const filteredCount =
    (state.category !== "all" ? 1 : 0) +
    (state.duration !== "all" ? 1 : 0) +
    (state.date ? 1 : 0) +
    (state.q.trim() ? 1 : 0);

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-[9.5px] font-bold tracking-[0.18em] uppercase transition-colors ${
      active
        ? "border-terracotta bg-terracotta text-cream"
        : "border-lapis/20 text-lapis/70 hover:border-lapis/50 hover:text-lapis"
    }`;

  return (
    <>
      <section className="relative overflow-hidden bg-lapis pt-32 pb-16 text-cream sm:pt-40 sm:pb-20">
        <AnimatePresence initial={false}>
          <motion.div
            key={meta?.label ?? "all"}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.28, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease }}
            className="absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={meta?.image ?? "/images/hero-nile.jpg"}
              alt=""
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-lapis/95 via-lapis/80 to-lapis" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <span className="inline-flex items-center gap-3 text-[10px] font-bold tracking-[0.42em] text-gold uppercase">
            <span className="h-px w-8 bg-gold/70" />
            {meta ? `${meta.label} collection` : "Four ways to meet the Nile"}
          </span>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={state.category}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease }}
            >
              <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,5.4vw,4rem)] leading-[1.02] font-semibold uppercase">
                {meta ? `${meta.label} journeys` : "All journeys"}
              </h1>
              <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-cream/75">
                {meta?.blurb ??
                  "Six signature routes across Aswan, Nubia, Luxor and the Nile by dahabiya. Prices include guides, transfers and entry fees."}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[9px] font-bold tracking-[0.26em] text-cream/55 uppercase">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Max 12 travellers
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Aswani guides
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" /> EGP & USD pricing
            </span>
          </div>
        </div>
      </section>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={meta?.accent ?? "default"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <NubianBand color={meta?.accent ?? "#D4A03E"} background="#1E4D7B" />
        </motion.div>
      </AnimatePresence>

      <section className="bg-cream py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="rounded-sm border border-gold/40 bg-sand/30 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-lapis/40"
                />
                <input
                  value={state.q}
                  onChange={(e) => update({ q: e.target.value })}
                  placeholder="Search Philae, dahabiya, Nubia, balloon…"
                  aria-label="Search journeys"
                  className="h-11 w-full rounded-sm border border-lapis/15 bg-cream pr-4 pl-10 text-[13px] text-lapis outline-none transition-colors placeholder:text-lapis/40 focus:border-gold focus:ring-2 focus:ring-gold/20"
                />
              </div>

              <div className="flex gap-2">
                <label className="relative">
                  <span className="sr-only">Sort journeys</span>
                  <SlidersHorizontal
                    size={14}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lapis/45"
                  />
                  <select
                    value={state.sort}
                    onChange={(e) => update({ sort: e.target.value })}
                    className="h-11 appearance-none rounded-sm border border-lapis/15 bg-cream pr-8 pl-8 text-[12px] font-semibold text-lapis outline-none focus:border-gold"
                  >
                    {sorts.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="relative hidden sm:block">
                  <span className="sr-only">Departure date</span>
                  <CalendarDays
                    size={14}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lapis/45"
                  />
                  <input
                    type="date"
                    value={state.date}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => update({ date: e.target.value })}
                    aria-label="Departure date"
                    className="h-11 rounded-sm border border-lapis/15 bg-cream pr-2 pl-8 text-[12px] font-medium text-lapis outline-none [color-scheme:light] focus:border-gold"
                  />
                </label>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-lapis/10 pt-4">
              <button
                type="button"
                onClick={() => update({ category: "all" })}
                className={chip(state.category === "all")}
              >
                All
              </button>
              {Object.entries(CATEGORY_META).map(([slug, category]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => update({ category: slug })}
                  className={chip(state.category === slug)}
                >
                  {category.label}
                </button>
              ))}

              <span className="mx-1 hidden h-4 w-px bg-lapis/15 sm:block" />

              {durations.map((duration) => (
                <button
                  key={duration.value}
                  type="button"
                  onClick={() => update({ duration: duration.value })}
                  className={`${chip(state.duration === duration.value)} hidden sm:inline-flex`}
                >
                  {duration.label}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 sm:hidden">
              <label className="relative flex-1">
                <span className="sr-only">Departure date</span>
                <CalendarDays
                  size={14}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lapis/45"
                />
                <input
                  type="date"
                  value={state.date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => update({ date: e.target.value })}
                  className="h-10 w-full rounded-sm border border-lapis/15 bg-cream pr-2 pl-8 text-[12px] text-lapis outline-none [color-scheme:light]"
                />
              </label>
              <label>
                <span className="sr-only">Duration</span>
                <select
                  value={state.duration}
                  onChange={(e) => update({ duration: e.target.value })}
                  className="h-10 rounded-sm border border-lapis/15 bg-cream px-2 text-[12px] font-medium text-lapis outline-none"
                >
                  {durations.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11.5px] text-lapis/55">
              <strong className="font-semibold text-lapis">{results.length}</strong>{" "}
              {results.length === 1 ? "journey" : "journeys"}
              {meta ? ` in ${meta.label}` : ""}
              {state.date ? ` departing after ${state.date}` : ""}
            </p>
            {filteredCount > 0 && (
              <button
                type="button"
                onClick={() => setState({ ...initial, sort: "featured" })}
                className="inline-flex items-center gap-1 rounded-full border border-lapis/20 px-3 py-1 text-[9px] font-bold tracking-[0.18em] text-lapis/60 uppercase transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <X size={10} /> Clear {filteredCount} filter{filteredCount > 1 ? "s" : ""}
              </button>
            )}
          </div>

          <motion.div layout className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            <AnimatePresence mode="popLayout" initial={false}>
              {results.map((tour, i) => (
                <motion.div
                  key={tour.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ duration: 0.35, ease, delay: Math.min(i, 6) * 0.03 }}
                >
                  <TourCard tour={tour} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>

            {results.length === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="col-span-full border border-dashed border-lapis/20 px-6 py-16 text-center"
              >
                <p className="font-display text-xl text-lapis">No journeys match those filters.</p>
                <p className="mt-2 text-[13.5px] text-lapis/60">
                  Widen the date, or ask our concierge for a private departure.
                </p>
                <button
                  type="button"
                  onClick={() => setState({ category: "all", duration: "all", date: "", q: "", sort: "featured" })}
                  className="mt-6 inline-flex rounded-full bg-lapis px-6 py-3 text-[10px] font-bold tracking-[0.24em] text-cream uppercase transition-colors hover:bg-terracotta"
                >
                  Reset search
                </button>
              </motion.div>
            )}
          </motion.div>

          {results.length > 0 && (
            <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[9.5px] font-bold tracking-[0.22em] text-lapis/40 uppercase">
              {["available", "limited", "soldout"].map((status) => (
                <span key={status} className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      status === "available"
                        ? "bg-lapis"
                        : status === "limited"
                          ? "bg-gold"
                          : "bg-lapis/25"
                    }`}
                  />
                  {DEPARTURE_LABELS[status]}
                </span>
              ))}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
