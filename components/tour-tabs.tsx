"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Check, ChevronDown, Star, Users } from "lucide-react";
import { DEPARTURE_LABELS, formatDate } from "@/lib/format";
import type { TourView } from "@/lib/tours";

const tabs = [
  { id: "itinerary", label: "Day by day" },
  { id: "highlights", label: "Highlights" },
  { id: "inclusions", label: "What's included" },
  { id: "departures", label: "Departures" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const statusStyles: Record<string, string> = {
  available: "bg-lapis text-cream",
  limited: "bg-gold text-lapis",
  soldout: "bg-lapis/15 text-lapis/50",
};

export function TourTabs({ tour }: { tour: TourView }) {
  const [tab, setTab] = useState<TabId>("itinerary");
  const [openDays, setOpenDays] = useState<number[]>(() =>
    tour.itinerary.length > 0 ? [tour.itinerary[0].day] : [],
  );

  const allOpen = openDays.length === tour.itinerary.length;
  const toggleDay = (day: number) =>
    setOpenDays((current) =>
      current.includes(day) ? current.filter((d) => d !== day) : [...current, day],
    );

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-lapis/15">
        <div className="flex flex-wrap gap-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative px-3 py-3 text-[10.5px] font-bold tracking-[0.18em] uppercase transition-colors sm:px-4 ${
                tab === item.id ? "text-terracotta" : "text-lapis/50 hover:text-lapis"
              }`}
            >
              {item.label}
              {tab === item.id && (
                <motion.span
                  layoutId="tour-tab-underline"
                  className="absolute inset-x-2 -bottom-px h-[2px] bg-terracotta"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          ))}
        </div>

        {tab === "itinerary" && tour.itinerary.length > 0 && (
          <button
            type="button"
            onClick={() =>
              setOpenDays(allOpen ? [] : tour.itinerary.map((day) => day.day))
            }
            className="mb-2 rounded-full border border-lapis/20 px-3.5 py-1.5 text-[9px] font-bold tracking-[0.2em] text-lapis/60 uppercase transition-colors hover:border-terracotta hover:text-terracotta"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="pt-6"
        >
          {tab === "itinerary" && (
            <ol className="space-y-2.5">
              {tour.itinerary.map((day) => {
                const isOpen = openDays.includes(day.day);
                return (
                  <li
                    key={day.day}
                    className={`overflow-hidden rounded-sm border transition-colors ${
                      isOpen ? "border-gold/60 bg-sand/35" : "border-lapis/12 bg-cream"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleDay(day.day)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-4 px-4 py-4 text-left"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-[12px] font-semibold transition-colors ${
                          isOpen
                            ? "border-terracotta bg-terracotta text-cream"
                            : "border-gold/60 bg-cream text-lapis"
                        }`}
                      >
                        {day.day}
                      </span>
                      <span className="flex-1 font-display text-[16px] font-semibold text-lapis">
                        {day.title}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 text-lapis/50 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-terracotta" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-4 pb-5 pl-[68px] text-[13.5px] leading-relaxed text-lapis/70">
                            {day.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ol>
          )}

          {tab === "highlights" && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {tour.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex gap-3 rounded-sm border border-lapis/12 bg-sand/25 p-4 text-[13.5px] leading-relaxed text-lapis/75"
                >
                  <Star size={14} className="mt-0.5 shrink-0 text-gold" />
                  {highlight}
                </li>
              ))}
            </ul>
          )}

          {tab === "inclusions" && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {tour.inclusions.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-sm border border-lapis/12 bg-cream p-4 text-[13.5px] leading-relaxed text-lapis/75"
                >
                  <Check size={14} className="mt-0.5 shrink-0 text-terracotta" />
                  {item}
                </li>
              ))}
            </ul>
          )}

          {tab === "departures" && (
            <div>
              <p className="mb-4 flex items-center gap-2 text-[12.5px] text-lapis/60">
                <CalendarDays size={13} className="text-gold" />
                Seat counts update live after every reservation.
              </p>
              <ul className="divide-y divide-lapis/10 rounded-sm border border-lapis/15">
                {tour.departures.map((departure) => (
                  <li
                    key={departure.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div>
                      <p className="font-display text-[14.5px] font-semibold text-lapis">
                        {formatDate(departure.date)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-lapis/50">
                        <Users size={11} />
                        {departure.status === "soldout"
                          ? "No seats left"
                          : `${departure.seats} seats left`}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[8.5px] font-bold tracking-[0.14em] uppercase ${
                        statusStyles[departure.status] ?? "bg-lapis text-cream"
                      }`}
                    >
                      {DEPARTURE_LABELS[departure.status] ?? departure.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
