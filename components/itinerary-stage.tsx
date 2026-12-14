"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { TourView } from "@/lib/tours";

const dayLabel = (day: number) => `Day ${String(day).padStart(2, "0")}`;

function DayStory({ day, title, description }: TourView["itinerary"][number]) {
  const activities = description.split(/\r?\n|;\s*|(?<=\.)\s+|,\s+/).map((text) => text.trim()).filter(Boolean);
  return (
    <article>
      <span className="inline-block rounded-full border border-gold/65 bg-sand px-3 py-1 text-xs font-bold text-lapis">{dayLabel(day)}</span>
      <h3 className="mt-3 font-display text-xl leading-tight font-semibold text-lapis sm:text-2xl">{title}</h3>
      {activities.length > 0 && (
        <ul className="mt-4 space-y-2 border-l border-gold/55 pl-4">
          {activities.map((activity, index) => (
            <li key={index} className="relative text-sm leading-relaxed text-lapis before:absolute before:top-2 before:-left-[1.24rem] before:size-1.5 before:rounded-full before:bg-gold">
              {/^(?:an?\s+)?optional\b/i.test(activity) && <span className="mr-2 inline-block rounded-full border border-gold/55 bg-sand px-2 text-xs font-semibold">Optional excursion</span>}
              {activity}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function ItineraryStage({ days }: { days: TourView["itinerary"] }) {
  const [active, setActive] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const reducedMotion = useReducedMotion();
  if (!days.length) return null;
  return (
    <section className="mt-9 min-w-0" aria-labelledby="itinerary-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="itinerary-heading" className="font-display text-2xl font-semibold text-lapis">Day-by-day itinerary</h2>
        <button type="button" aria-pressed={showAll} onClick={() => setShowAll((current) => !current)}
          className="min-h-12 rounded-full border border-gold/60 px-3 text-sm font-semibold text-lapis hover:bg-sand">
          {showAll ? "View One Day" : "View All Days"}
        </button>
      </div>
      <div className="mt-3 rounded-xl border border-gold/50 bg-gradient-to-br from-cream to-sand/50 p-4 sm:p-6">
        <div role="group" aria-label="Choose itinerary day" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto p-1">
          {days.map(({ day }, index) => (
            <button key={index} type="button" aria-pressed={!showAll && active === index}
              onClick={() => { setActive(index); setShowAll(false); }}
              className={`min-h-12 shrink-0 rounded-full border px-3 font-display text-sm font-semibold ${!showAll && active === index ? "border-gold bg-lapis text-cream" : "border-gold/50 bg-cream text-lapis hover:border-terracotta"}`}>
              {dayLabel(day)}
            </button>
          ))}
        </div>
        <svg aria-hidden="true" viewBox="0 0 160 8" className="mt-4 h-2 w-40 text-gold">
          <path d="M0 4h44l9-3 9 6 9-6 9 6 9-6 9 6 9-3h53" fill="none" stroke="currentColor" />
        </svg>
        <motion.div key={showAll ? "all" : active} initial={reducedMotion ? false : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.22 }}
          className="mt-4 space-y-7" aria-live="polite">
          {showAll ? days.map((day, index) => <DayStory key={index} {...day} />) : <DayStory {...days[active]} />}
        </motion.div>
      </div>
    </section>
  );
}
