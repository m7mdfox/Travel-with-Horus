import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TourCard } from "@/components/tour-card";
import { Reveal } from "@/components/reveal";
import { SectionLabel } from "@/components/nubian-trim";
import type { TourView } from "@/lib/tours";

export function FeaturedJourneys({ tours }: { tours: TourView[] }) {
  return (
    <section id="journeys" className="relative bg-sand/30 py-20 sm:py-28">
      <div className="paper-grain absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-2xl">
            <SectionLabel>Signature journeys</SectionLabel>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.04] font-semibold text-lapis">
              Departures worth
              <span className="text-terracotta"> rearranging your year for</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/tours"
              className="group inline-flex items-center gap-2 border-b border-lapis/30 pb-1 text-[11px] font-bold tracking-[0.24em] text-lapis uppercase transition-colors hover:border-terracotta hover:text-terracotta"
            >
              All journeys
              <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6">
          {tours.map((tour, i) => (
            <TourCard key={tour.id} tour={tour} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
