import Link from "next/link";
import { ArrowUpRight, Ship } from "lucide-react";
import { CATEGORY_META } from "@/lib/format";
import { Price } from "@/components/currency-provider";
import { SectionLabel } from "@/components/nubian-trim";
import { Reveal } from "@/components/reveal";
import type { TourView } from "@/lib/tours";

const order = ["aswan", "nubia", "luxor", "dahabiya"];

function CategoryCard({ slug, index, tours }: { slug: string; index: number; tours: TourView[] }) {
  const meta = CATEGORY_META[slug];

  return (
    <Reveal delay={index * 0.08}>
      <Link
        href={`/tours?category=${slug}`}
        className="group relative isolate flex min-h-[19rem] items-end overflow-hidden border border-gold/65 bg-lapis sm:min-h-[24rem] xl:min-h-[28rem]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={meta.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-20 size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-lapis from-15% via-lapis/75 via-45% to-lapis/5" />
        <div aria-hidden="true" className="category-frame pointer-events-none absolute inset-3 border border-gold/40" />
        <div className="w-full min-w-0 p-5 text-cream sm:p-6">
          {tours.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5 text-xs">
              <span className="rounded-full border border-gold/60 bg-lapis px-2.5 py-1">
                {tours.length} {tours.length === 1 ? "tour" : "tours"}
              </span>
              <span className="rounded-full bg-sand px-2.5 py-1 font-semibold text-lapis">
                From <Price egp={Math.min(...tours.map((tour) => tour.priceEgp))} usd={Math.min(...tours.map((tour) => tour.priceUsd))} />
              </span>
            </div>
          )}
          <h3 className="font-display text-[26px] leading-none font-semibold uppercase">
            {meta.label}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-cream">
            {meta.blurb}
          </p>
          <span className="mt-4 flex items-center gap-2 text-xs font-semibold text-sand">
            View journeys
            <ArrowUpRight
              size={13}
              aria-hidden="true"
              className="text-gold motion-safe:transition-[transform,translate,opacity] motion-safe:duration-300 opacity-75 group-hover:opacity-100 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
            />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export function CategoryShowcase({ tours }: { tours: TourView[] }) {
  return (
    <section id="destinations" className="relative scroll-mt-24 overflow-x-hidden bg-cream py-12 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-xl">
            <SectionLabel>Four ways to meet the Nile</SectionLabel>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] font-semibold text-lapis">
              Choose your Nile journey
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-[14px] leading-relaxed text-lapis/65">
              Each collection is run by guides who grew up beside these temples and villages.
              Same care, very different riverside.
            </p>
          </Reveal>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {order.map((slug, i) => (
            <CategoryCard key={slug} slug={slug} index={i} tours={tours.filter((tour) => tour.category === slug)} />
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-4 flex flex-col gap-5 rounded-sm border border-gold/50 bg-sand/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-4">
              <Ship size={26} className="mt-0.5 shrink-0 text-terracotta" strokeWidth={1.4} />
              <div>
                <h3 className="font-display text-[19px] leading-snug font-semibold text-lapis">
                  Charter a dahabiya, or build your own week
                </h3>
                <p className="mt-1 max-w-lg text-[13px] leading-relaxed text-lapis/65">
                  A private sailboat with your own crew and cook, or a tailor-made route across
                  Nubia and Luxor. Tell us the month and we plan the rest.
                </p>
              </div>
            </div>
            <Link
              href="/tailor-made"
              className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-terracotta px-4 py-3 text-xs font-bold text-cream transition-colors hover:bg-lapis sm:px-6"
            >
              Start a custom trip
              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
