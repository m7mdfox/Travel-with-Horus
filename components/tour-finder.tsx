"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Compass, Search } from "lucide-react";
import { CATEGORY_META } from "@/lib/format";

const durations = [
  { value: "any", label: "Any length" },
  { value: "short", label: "2 – 3 days" },
  { value: "mid", label: "4 – 5 days" },
  { value: "long", label: "6+ days" },
];

export function TourFinder({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [duration, setDuration] = useState("any");
  const [date, setDate] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (duration !== "any") params.set("duration", duration);
    if (date) params.set("date", date);
    router.push(`/tours${params.size ? `?${params.toString()}` : ""}`);
  };

  const fieldClass =
    "h-12 w-full appearance-none rounded-sm border border-lapis/15 bg-cream/80 px-3.5 text-[13px] font-medium text-lapis outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/25";
  const labelClass =
    "mb-1.5 block text-[9px] font-bold tracking-[0.32em] text-lapis/75 uppercase";

  return (
    <form
      onSubmit={submit}
      className={`glass rounded-sm border border-gold/40 p-4 shadow-[0_30px_80px_-40px_rgba(15,38,60,0.9)] sm:p-5 ${className}`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_auto]">
        <div>
          <label htmlFor="finder-category" className={labelClass}>
            Category
          </label>
          <select
            id="finder-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={fieldClass}
          >
            <option value="all">All of Egypt</option>
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="finder-duration" className={labelClass}>
            Duration
          </label>
          <select
            id="finder-duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={fieldClass}
          >
            {durations.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="finder-date" className={labelClass}>
            Travel from
          </label>
          <input
            id="finder-date"
            type="date"
            value={date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDate(e.target.value)}
            className={`${fieldClass} [color-scheme:light]`}
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-terracotta px-6 text-[11px] font-bold tracking-[0.2em] text-cream uppercase transition-colors hover:bg-lapis lg:w-auto"
          >
            <Search size={15} className="transition-transform group-hover:scale-110" />
            Find journeys
          </button>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-lapis/55">
        <Compass size={12} className="text-gold" />
        Aswani guides · private departures · no hidden fees
      </p>
    </form>
  );
}
