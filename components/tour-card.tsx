"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Users } from "lucide-react";
import { Price } from "@/components/currency-provider";
import { CATEGORY_META, DEPARTURE_LABELS, formatDateShort } from "@/lib/format";
import type { TourView } from "@/lib/tours";

const statusStyles: Record<string, string> = {
  available: "bg-lapis text-cream",
  limited: "bg-gold text-lapis",
  soldout: "bg-lapis/40 text-cream/90",
};

export function TourCard({ tour, index = 0 }: { tour: TourView; index?: number }) {
  const meta = CATEGORY_META[tour.category];
  const departure = tour.nextDeparture;

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-gold/35 bg-sand/40"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.heroImage}
          alt={tour.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.07]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-lapis/70 via-transparent to-transparent opacity-80" />

        <span className="absolute top-4 left-4 rounded-full border border-cream/30 bg-lapis/70 px-3 py-1 text-[9px] font-bold tracking-[0.25em] text-cream uppercase backdrop-blur-sm">
          {meta?.label ?? tour.category}
        </span>

        <span className="absolute top-4 right-4 flex items-center gap-1 rounded-full bg-cream/90 px-2.5 py-1 text-[10px] font-bold text-lapis">
          ★ {tour.rating.toFixed(1)}
        </span>

        {departure && (
          <span
            className={`absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[9px] font-bold tracking-[0.16em] uppercase ${statusStyles[departure.status] ?? "bg-lapis text-cream"}`}
          >
            <CalendarDays size={11} />
            {formatDateShort(departure.date)} · {DEPARTURE_LABELS[departure.status]}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-4 text-[10px] font-semibold tracking-[0.2em] text-lapis/60 uppercase">
          <span>{tour.durationDays} days</span>
          <span className="h-3 w-px bg-lapis/20" />
          <span className="flex items-center gap-1">
            <Users size={11} /> max {tour.maxGroup}
          </span>
        </div>

        <h3 className="font-display text-[21px] leading-tight font-semibold text-lapis transition-colors group-hover:text-terracotta sm:text-[22px]">
          <Link href={`/tours/${tour.slug}`} className="after:absolute after:inset-0">
            {tour.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-lapis/65">
          {tour.summary}
        </p>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-gold/30 pt-5 mt-5">
          <div>
            <span className="block text-[9px] font-bold tracking-[0.3em] text-lapis/45 uppercase">
              From / person
            </span>
            <Price
              egp={tour.priceEgp}
              usd={tour.priceUsd}
              className="font-display text-[19px] font-semibold text-terracotta"
            />
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lapis/20 text-lapis transition-all duration-300 group-hover:border-terracotta group-hover:bg-terracotta group-hover:text-cream">
            <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
