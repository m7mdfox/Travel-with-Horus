"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Star, Users } from "lucide-react";
import { Price } from "@/components/currency-provider";
import { CATEGORY_META } from "@/lib/format";
import type { TourView } from "@/lib/tours";

export function TourCard({ tour, index = 0 }: { tour: TourView; index?: number }) {
  const meta = CATEGORY_META[tour.category];

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      data-reveal=""
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="h-full min-w-0"
    >
      <Link href={`/tours/${tour.slug}`} className="group relative isolate flex h-full min-w-0 cursor-pointer flex-col overflow-hidden border border-gold/50 bg-cream shadow-sm transition hover:border-gold hover:shadow-md active:bg-sand/50 focus-visible:outline-2 focus-visible:outline-gold">
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[4/3]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.heroImage}
          alt={tour.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-lapis/70 via-transparent to-transparent opacity-80" />

        <span className="absolute top-5 left-0 border-y border-r border-gold bg-lapis px-4 py-2 text-[10px] font-bold tracking-widest text-cream uppercase">
          {meta?.label ?? tour.category}
        </span>

      </div>

      <div className="relative -mt-7 mr-4 self-end border border-gold bg-lapis px-4 py-2 text-cream shadow-md">
        {tour.priceEgp || tour.priceUsd ? (
          <>
            <span className="block text-[10px] text-sand">From / person</span>
            <Price egp={tour.priceEgp} usd={tour.priceUsd} className="font-display text-lg font-semibold" />
          </>
        ) : <span className="text-sm font-semibold">Price on request</span>}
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
          {tour.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-lapis/75">
          {tour.summary}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-2 border-t border-gold/40 pt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-lapis">
              <span className="inline-flex items-center gap-1.5">
                <Star size={14} aria-hidden="true" className="fill-gold text-lapis" />
                {tour.reviewCount > 0
                  ? `${tour.rating.toFixed(1)} · ${tour.reviewCount} ${tour.reviewCount === 1 ? "review" : "reviews"}`
                  : "No reviews yet"}
              </span>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/50 text-lapis transition-colors group-hover:bg-lapis group-hover:text-cream">
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
      </Link>
    </motion.article>
  );
}
