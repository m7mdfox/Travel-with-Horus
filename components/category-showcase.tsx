"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Hero, destinations } from "@/components/hero";
import { Price } from "@/components/currency-provider";
import { CATEGORY_META } from "@/lib/format";

type Collection = {
  slug: typeof destinations[number];
  count: number;
  egp: number;
  usd: number;
  preview: { title: string; slug: string; days: number } | null;
};

const stories = {
  aswan: ["Between the granite islands", "Take the river route to Philae. Beyond the temple colonnades, your Aswani host knows the narrow channels where feluccas wait for the afternoon wind."],
  nubia: ["Life on the island banks", "Follow a painted lane from the landing into a Nubian village. Leave time for karkade, a kitchen visit, and the stories your host shares over tea."],
  luxor: ["Before the temples wake", "Cross to the west bank while the fields are still cool. Walk among the tombs with a local guide, then return to the river as the light reaches the columns."],
  dahabiya: ["A river day under sail", "Step aboard a traditional dahabiya. With a cook and crew on board, the days open up around village landings, temple walks and dinner on deck."],
};

function Pickup({ slug }: { slug: Collection["slug"] }) {
  const city = slug === "luxor" ? "Luxor" : slug === "dahabiya" ? "Aswan or Luxor" : "Aswan";
  return <span className="inline-flex items-center gap-1.5 text-xs"><MapPin size={14} aria-hidden="true" />{city} airport or hotel pickup</span>;
}

function CollectionFacts({ item }: { item: Collection }) {
  return (
    <p className="text-sm font-semibold">
      {item.count} {item.count === 1 ? "journey" : "journeys"}
      {item.count > 0 && <> · From <Price egp={item.egp} usd={item.usd} /></>}
    </p>
  );
}

function JourneyLinks({ item }: { item: Collection }) {
  return (
    <div className="mt-3 border-t border-gold/40">
      {item.preview && (
        <Link href={`/tours/${item.preview.slug}`} className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm font-semibold hover:underline">
          <span>{item.preview.title} <span className="font-normal">· {item.preview.days}d</span></span><ArrowUpRight size={17} className="shrink-0" aria-hidden="true" />
        </Link>
      )}
      <Link href={`/tours?category=${item.slug}`} className="inline-flex min-h-12 items-center text-sm underline decoration-gold underline-offset-4">
        Explore {CATEGORY_META[item.slug].label} journeys
      </Link>
    </div>
  );
}

export function CategoryShowcase({ collections }: { collections: Collection[] }) {
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const item = collections[active];
  const [title, story] = stories[item.slug];

  function select(index: number, animate = false) {
    setActive(index);
    const track = rail.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (track?.clientWidth && slide) {
      track.scrollTo({
        left: slide.offsetLeft,
        behavior: animate && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
      });
    }
  }

  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.65) setActive(Number((entry.target as HTMLElement).dataset.index));
      }
    }, { root: track, threshold: 0.65 });
    Array.from(track.children).forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Hero active={active} onSelect={select} />
      <section id="destinations" aria-labelledby="collection-heading" className="relative isolate scroll-mt-16 overflow-hidden bg-gradient-to-b from-cream via-cream to-sand/55 py-12 sm:py-20 lg:scroll-mt-24">
        <svg aria-hidden="true" viewBox="0 0 360 240" fill="none" stroke="currentColor" className="pointer-events-none absolute -top-5 -right-6 -z-10 w-64 text-gold/20 md:w-96">
          {[0, 1, 2, 3, 4].map((n) => <path key={n} transform={`translate(${n * 72} 0)`} d="M1 220V84a35 35 0 0 1 70 0v136M11 220V85a25 25 0 0 1 50 0v135M0 40l36-26 36 26M0 32 36 6l36 26" />)}
        </svg>
        <div className="mx-auto max-w-7xl px-5 md:px-12">
          <h2 id="collection-heading" className="mb-6 font-display text-3xl leading-tight font-semibold text-lapis md:mb-9 md:text-5xl">Four ways to meet the Nile</h2>
          <div className="hidden items-center gap-10 md:grid md:grid-cols-[1.12fr_1fr] lg:gap-16">
            <div className="relative isolate aspect-[5/4] overflow-hidden rounded-[28px] bg-sand">
              {collections.map((collection, index) => (
                <img key={collection.slug} src={CATEGORY_META[collection.slug].image} alt={active === index ? CATEGORY_META[collection.slug].label : ""} loading="lazy" decoding="async"
                  className={`absolute inset-0 -z-20 size-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${index === active ? "opacity-100" : "opacity-0"}`} />
              ))}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0F2740]/90 via-transparent to-transparent" />
              <div className="absolute inset-x-7 bottom-6 space-y-2 text-cream">
                <CollectionFacts item={item} /><Pickup slug={item.slug} />
              </div>
            </div>
            <div className="min-w-0">
              <div role="group" aria-label="Choose a destination" className="flex flex-wrap gap-x-3 border-b border-gold/35">
                {collections.map((collection, index) => (
                  <button key={collection.slug} type="button" aria-pressed={active === index} onClick={() => select(index)}
                    onPointerEnter={(event) => { if (event.pointerType === "mouse") select(index); }}
                    className={`min-h-12 border-b-2 text-sm font-semibold ${active === index ? "border-terracotta text-terracotta" : "border-transparent text-lapis"}`}>
                    {CATEGORY_META[collection.slug].label}
                  </button>
                ))}
              </div>
              <div key={item.slug} className="stage-story pt-6">
                <h3 className="font-display text-3xl leading-tight font-semibold lg:text-4xl">{title}</h3>
                <p className="mt-4 max-w-prose leading-relaxed">{story}</p>
                <JourneyLinks item={item} />
              </div>
            </div>
          </div>
          <div ref={rail} aria-label="Destination journeys" className="no-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain md:hidden">
            {collections.map((collection, index) => (
              <article key={collection.slug} data-index={index} className="relative isolate flex min-h-[27rem] basis-[94%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[28px] bg-sand p-5 text-cream">
                <img src={CATEGORY_META[collection.slug].image} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 size-full object-cover" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0F2740] via-[#0F2740]/70 to-transparent" />
                <Pickup slug={collection.slug} />
                <h3 className="mt-3 font-display text-3xl font-bold">{CATEGORY_META[collection.slug].label}</h3>
                <p className="my-2 text-sm leading-relaxed">{CATEGORY_META[collection.slug].blurb}</p>
                <CollectionFacts item={collection} /><JourneyLinks item={collection} />
              </article>
            ))}
          </div>
          <div className="flex justify-center md:hidden" role="group" aria-label="Carousel progress">
            {collections.map((collection, index) => (
              <button key={collection.slug} type="button" aria-label={`Show ${CATEGORY_META[collection.slug].label}`} aria-pressed={active === index}
                onClick={() => select(index, true)} className="grid size-12 place-items-center">
                <span className={`h-1.5 rounded-full ${active === index ? "w-6 bg-terracotta" : "w-1.5 bg-lapis/45"}`} />
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
