import { Star } from "lucide-react";
import { SectionLabel } from "@/components/nubian-trim";

type Review = {
  id: string;
  name: string;
  country: string;
  quote: string;
  rating: number;
  tourTitle: string;
};

function ReviewCard({ review, duplicate }: { review: Review; duplicate: boolean }) {
  return (
    <figure aria-hidden={duplicate || undefined} data-duplicate={duplicate ? "" : undefined} className="mx-2 flex w-[min(310px,calc(100vw-3rem))] shrink-0 flex-col justify-between rounded-sm border border-gold/35 bg-sand/50 p-6 sm:w-[380px]">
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
  if (!reviews.length) return null;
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
        {[first, second].filter((row) => row.length).map((row, rowIndex) => (
          <div key={rowIndex} className="marquee-window relative overflow-hidden" tabIndex={0} role="region" aria-label={`Traveller reviews, row ${rowIndex + 1}`}>
            <div
              className={`marquee-track will-change-transform ${rowIndex === 1 ? "reverse" : ""}`}
            >
              {Array.from({ length: Math.ceil(6 / row.length) * 2 }, () => row).flat().map((review, i) => (
                <ReviewCard key={`${review.id}-${i}`} review={review} duplicate={i >= row.length} />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-cream to-transparent sm:w-32" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-cream to-transparent sm:w-32" />
          </div>
        ))}
      </div>

      <p
        className="mt-8 text-center text-[10px] font-bold tracking-[0.32em] text-lapis/40 uppercase"
      >
        ★ 4.9 average · 443 reviews · TripAdvisor & Google
      </p>
    </section>
  );
}
