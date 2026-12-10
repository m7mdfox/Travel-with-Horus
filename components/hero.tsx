import { ChevronDown } from "lucide-react";
import { TourFinder } from "@/components/tour-finder";

export function Hero() {
  return (
    <section className="relative isolate bg-lapis text-cream">
      <div className="relative isolate flex items-center overflow-hidden pt-28 pb-16 sm:min-h-[73svh] sm:pt-36 sm:pb-32">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-nile.jpg"
          alt="Feluccas sailing the Nile near Aswan at golden hour"
          fetchPriority="high"
          decoding="async"
          className="hero-photo absolute inset-0 -z-20 size-full object-cover object-[62%_center]"
        />
        <div aria-hidden="true" className="hero-vignette pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-22 bottom-11 border border-gold/45 sm:inset-x-6 sm:top-26 sm:bottom-14" />

        <div className="relative mx-auto w-full max-w-7xl px-7 sm:px-14">
          <svg
            viewBox="0 0 240 240"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className="hero-sun pointer-events-none absolute -top-7 left-10 -z-10 w-44 text-gold sm:-top-16 sm:left-40 sm:w-80"
          >
            <circle cx="120" cy="120" r="115" strokeDasharray="2 5" />
            <circle cx="120" cy="120" r="101" />
            <circle cx="120" cy="120" r="84" />
            <path d="M120 19 221 120 120 221 19 120Z M49 49h142v142H49Z" />
            <path d="M69 121q51-47 102 0-51 47-102 0Zm52 22-12 31m28-37q4 17 23 20" strokeWidth="2" />
            <circle cx="120" cy="121" r="13" strokeWidth="2" />
          </svg>
          <div className="hero-intro max-w-2xl">
            <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-wider text-sand sm:mb-5 sm:text-xs">
              <span aria-hidden="true" className="h-px w-7 bg-gold" />
              Aswan · Nubia · Luxor · Dahabiya
            </p>
            <h1 className="font-display text-4xl leading-[1.04] font-semibold sm:text-6xl lg:text-7xl">
              Sail the Nile
              <span className="block text-sand">like a local</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream sm:mt-5 sm:text-base">
              From airport and hotel pickups in Aswan and Luxor to private temple tours,
              Nubian village stays, and slow days aboard traditional dahabiyas.
            </p>
          </div>
        </div>

        <a href="#destinations" aria-label="Scroll to destinations" className="absolute right-12 bottom-16 hidden size-11 place-items-center sm:grid">
          <span className="hero-compass grid size-10 place-items-center rounded-full border border-gold/70 bg-lapis/80 text-sand">
            <ChevronDown size={20} aria-hidden="true" />
          </span>
        </a>
      </div>

      <div className="relative z-10 mx-auto -mt-9 max-w-7xl px-4 pb-4 sm:-mt-12 sm:px-8 sm:pb-5">
        <TourFinder />
      </div>
    </section>
  );
}
