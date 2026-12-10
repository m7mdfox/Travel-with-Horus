"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { CATEGORY_META } from "@/lib/format";
import { TOUR_DURATIONS } from "@/lib/tour-duration";

const destinations = [
  { value: "all", label: "All Journeys" },
  ...Object.entries(CATEGORY_META).map(([value, { label }]) => ({ value, label })),
];

export function TourFinder() {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [duration, setDuration] = useState(TOUR_DURATIONS[0]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (duration.value !== "all") params.set("duration", duration.value);
    router.push(params.size ? `/tours?${params}` : "/tours");
  };

  return (
    <form
      onSubmit={submit}
      aria-label="Find an Upper Egypt journey"
      className="min-w-0 rounded-sm border border-gold/50 bg-cream p-3.5 text-lapis shadow-xl shadow-lapis/15 sm:p-5"
    >
      <p className="mb-2.5 border-b border-gold/35 pb-2 text-[10px] leading-relaxed font-semibold tracking-[0.12em] uppercase sm:text-[11px]">
        Upper Egypt Ground Experiences <span className="hidden text-terracotta sm:inline" aria-hidden="true">•</span>{" "}
        <span className="block sm:inline">Aswan &amp; Luxor Airport Meet &amp; Assist</span>
      </p>

      <div className="grid min-w-0 gap-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center">
        <div
          role="group"
          aria-label="Destination"
          className="no-scrollbar -mx-1 flex min-w-0 gap-1.5 overflow-x-auto p-1 lg:gap-2"
        >
          {destinations.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
              className={`min-h-11 shrink-0 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis sm:px-4 ${
                category === value
                  ? "border-gold bg-lapis text-gold"
                  : "border-gold/45 bg-cream text-lapis hover:bg-sand"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2.5">
          <label className="relative flex min-h-12 min-w-0 items-center justify-between gap-1 rounded-sm border border-gold/55 bg-sand/35 px-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lapis">
            <span className="min-w-0 py-1" aria-hidden="true">
              <span className="block text-[9px] font-semibold tracking-widest uppercase">Duration</span>
              <span className="block text-xs leading-tight font-semibold">{duration.label}</span>
            </span>
            <ChevronDown size={15} className="shrink-0" aria-hidden="true" />
            <select
              aria-label="Duration"
              value={duration.value}
              onChange={(event) => setDuration(TOUR_DURATIONS.find((option) => option.value === event.target.value) ?? TOUR_DURATIONS[0])}
              className="absolute inset-0 size-full cursor-pointer text-base opacity-0"
            >
              {TOUR_DURATIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-sm bg-terracotta px-3 text-sm font-bold text-cream transition-colors hover:bg-lapis focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis sm:px-5"
          >
            Explore Journeys <ArrowUpRight size={15} className="shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}
