import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { TourFinder } from "@/components/tour-finder";

export function Hero() {
  return (
    <section className="relative isolate bg-lapis text-cream">
      <div className="relative isolate flex min-h-[78svh] items-center overflow-hidden pt-28 pb-26 sm:pt-36 sm:pb-32">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-nile.jpg"
          alt="Feluccas sailing the Nile near Aswan at golden hour"
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover object-[62%_center]"
        />
        <div aria-hidden="true" className="hero-vignette pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-24 bottom-14 border border-[rgba(212,160,62,0.45)] sm:inset-x-6" />

        <div className="relative mx-auto w-full max-w-7xl px-8 sm:px-14">
          <svg
            viewBox="0 0 240 240"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className="hero-sun pointer-events-none absolute -top-16 left-8 -z-10 w-56 text-gold sm:left-40 sm:w-80"
          >
            <circle cx="120" cy="120" r="115" strokeDasharray="2 5" />
            <circle cx="120" cy="120" r="101" />
            <circle cx="120" cy="120" r="84" />
            <path d="M120 19 221 120 120 221 19 120Z M49 49h142v142H49Z" />
            <path d="M69 121q51-47 102 0-51 47-102 0Zm52 22-12 31m28-37q4 17 23 20" strokeWidth="2" />
            <circle cx="120" cy="121" r="13" strokeWidth="2" />
          </svg>
          <div className="hero-intro max-w-2xl">
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-widest text-sand">
              <span aria-hidden="true" className="h-px w-7 bg-gold" />
              Aswan · Nubia · Luxor · Dahabiya
            </p>
            <h1 className="font-display text-[clamp(2.65rem,7vw,6rem)] leading-[0.98] font-semibold">
              Sail the Nile
              <span className="block text-sand">like a local</span>
            </h1>
            <p className="mt-5 max-w-lg leading-relaxed text-cream">
              Private journeys through Aswan, Nubia and Luxor, and slow days aboard our
              dahabiyas. Guided by Aswanis, paced for the river, capped at twelve travellers.
            </p>
            <Link
              href="/tours"
              className="mt-7 inline-flex min-h-11 items-center gap-3 border border-gold bg-cream px-5 text-sm font-semibold text-lapis transition-colors hover:bg-sand"
            >
              Explore journeys <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <a href="#destinations" aria-label="Scroll to destinations" className="absolute right-8 bottom-15 grid size-11 place-items-center sm:right-12">
          <span className="hero-compass grid size-10 place-items-center rounded-full border border-gold/70 bg-lapis/80 text-sand">
            <ChevronDown size={20} aria-hidden="true" />
          </span>
        </a>
      </div>

      <div className="relative z-10 mx-auto -mt-12 max-w-7xl px-5 pb-5 sm:px-8">
        <TourFinder className="hero-finder" />
      </div>
    </section>
  );
}
