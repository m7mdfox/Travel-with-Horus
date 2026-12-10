"use client";

import { Star } from "lucide-react";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/nubian-trim";

type Review = {
  id: string;
  name: string;
  country: string;
  quote: string;
  rating: number;
  tourTitle: string;
};

function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="mx-2 flex w-[310px] shrink-0 flex-col justify-between rounded-sm border border-gold/35 bg-sand/50 p-6 sm:w-[380px]">
      <div>
        <div className="flex gap-1">
          {Array.from({ length: review.rating }).map((_, i) => (
            <Star key={i} size={12} className="fill-gold text-gold" />
          ))}
        </div>
        <blockquote className="mt-4 text-[14px] leading-relaxed text-lapis/85">
          “{review.quote}”
        </blockquote>
      </div>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-gold/25 pt-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lapis font-display text-[13px] font-semibold text-cream">
          {review.name
            .replace(/^The /, "")
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")}
        </span>
        <span>
          <span className="block font-display text-[13px] font-semibold text-lapis">{review.name}</span>
          <span className="block text-[10px] tracking-[0.12em] text-lapis/50 uppercase">
            {review.country} · {review.tourTitle}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialMarquee({ reviews }: { reviews: Review[] }) {
  const first = reviews.slice(0, Math.ceil(reviews.length / 2));
  const second = reviews.slice(Math.ceil(reviews.length / 2));

  return (
    <section className="relative overflow-hidden bg-cream py-20 sm:py-24">
      <div className="mx-auto mb-10 max-w-7xl px-5 text-center sm:px-8">
        <SectionLabel>Verified travellers</SectionLabel>
        <h2 className="mt-4 font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold text-lapis">
          Letters from the riverbank
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-lapis/60">
          Hover to pause. Every review is from a guest who travelled with us on the Nile.
        </p>
      </div>

      <div className="marquee space-y-4" aria-label="Traveller reviews">
        {[first, second].map((row, rowIndex) => (
          <div key={rowIndex} className="relative overflow-hidden">
            <div
              className={`marquee-track ${rowIndex === 1 ? "reverse" : ""}`}
              style={{ animationPlayState: undefined }}
            >
              {[...row, ...row, ...row, ...row].map((review, i) => (
                <ReviewCard key={`${review.id}-${i}`} review={review} />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-cream to-transparent sm:w-32" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-cream to-transparent sm:w-32" />
          </div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-8 text-center text-[10px] font-bold tracking-[0.32em] text-lapis/40 uppercase"
      >
        ★ 4.9 average · 443 reviews · TripAdvisor & Google
      </motion.p>
    </section>
  );
}
