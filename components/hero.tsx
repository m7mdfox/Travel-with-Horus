import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORY_META } from "@/lib/format";

export const destinations = ["aswan", "nubia", "luxor", "dahabiya"] as const;

export function Hero({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return (
    <section aria-labelledby="nile-headline" className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/hero-nile.jpg" alt="Feluccas sailing at golden hour near Aswan" decoding="async" fetchPriority="high"
        className="hero-photo pointer-events-none absolute inset-0 -z-30 size-full object-cover object-[64%_center]" />
      <div aria-hidden="true" className="hero-preview pointer-events-none absolute inset-0 -z-30">
        <img key={active} src={CATEGORY_META[destinations[active]].image} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
      </div>
      <div aria-hidden="true" className="hero-vignette absolute inset-0 -z-20" />
      <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 pt-24 pb-16 text-center text-cream md:justify-start md:px-12 md:pt-32 md:pb-24 md:text-left">
        <div className="hero-intro w-full max-w-3xl">
          <p className="mx-auto mb-5 inline-flex max-w-xs items-center gap-2 rounded-full border border-gold/45 bg-lapis/50 px-3 py-2 text-[10px] leading-relaxed font-semibold tracking-[0.12em] uppercase md:mb-7 md:max-w-none">
            <span aria-hidden="true" className="hero-pulse size-2 shrink-0 rounded-full bg-gold" />
            Aswan &amp; Luxor Ground Hosting • Private Local Journeys
          </p>
          <h1 id="nile-headline" className="font-display text-[clamp(2.25rem,5.6vw,5.4rem)] leading-[1.02] font-bold">
            The Nile,<br />Guided by Those
            <em className="mt-1 block font-body text-[0.78em] font-normal text-sand">Who Call It Home.</em>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-cream md:mx-0 md:text-lg">
            From your Aswan or Luxor airport welcome to private temple dawns, Nubian island villages, and multi-day dahabiya sails.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start md:gap-3">
            <Link href="/tours" className="inline-flex min-h-[50px] items-center gap-1.5 rounded-full bg-terracotta px-3 text-[13px] font-bold text-cream hover:bg-lapis md:px-6">
              Explore Journeys <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/tailor-made" className="inline-flex min-h-[50px] items-center rounded-full border border-gold bg-lapis/40 px-3 text-[13px] font-bold text-cream hover:bg-lapis/70 md:px-6">
              Design a Private Charter
            </Link>
          </div>
        </div>
      </div>
      <nav aria-label="Preview a destination" className="no-scrollbar mx-auto flex w-full max-w-7xl gap-2 overflow-x-auto px-4 pb-2 md:gap-7 md:px-12">
        {destinations.map((slug, index) => (
          <a key={slug} href="#destinations" aria-current={active === index ? "true" : undefined}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") onSelect(index); }}
            onFocus={() => onSelect(index)} onClick={() => onSelect(index)}
            className={`flex min-h-12 shrink-0 flex-1 items-center justify-center gap-1.5 border-t font-display text-sm md:justify-start md:gap-3 md:text-2xl ${active === index ? "border-terracotta text-terracotta" : "border-gold/50 text-lapis"}`}>
            <span className="font-body text-[10px] italic md:text-sm">0{index + 1}</span>{CATEGORY_META[slug].label}
          </a>
        ))}
      </nav>
    </section>
  );
}
