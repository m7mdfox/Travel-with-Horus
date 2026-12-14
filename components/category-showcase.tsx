"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Hero } from "@/components/hero";
import { Price } from "@/components/currency-provider";

type Collection = {
  slug: string;
  label: string;
  image: string;
  blurb: string;
  count: number;
  egp: number;
  usd: number;
  preview: { title: string; slug: string; days: number } | null;
};

function collectionHref(item: Collection) {
  return item.preview ? `/tours/${item.preview.slug}` : `/tours?category=${encodeURIComponent(item.slug)}`;
}

function Pickup({ slug }: { slug: Collection["slug"] }) {
  const city = slug === "luxor" ? "Luxor" : slug === "dahabia" ? "Aswan or Luxor" : "Aswan";
  return <span className="inline-flex items-center gap-1.5 text-xs"><MapPin size={14} aria-hidden="true" />{city} airport or hotel pickup</span>;
}

function CollectionFacts({ item }: { item: Collection }) {
  return (
    <p className="text-sm font-semibold">
      {item.count} {item.count === 1 ? "journey" : "journeys"}
      {(item.egp > 0 || item.usd > 0) && <> · From <Price egp={item.egp} usd={item.usd} /></>}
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
      <Link href={`/tours?category=${encodeURIComponent(item.slug)}`} className="inline-flex min-h-12 items-center text-sm underline decoration-gold underline-offset-4">
        Explore {item.label} journeys
      </Link>
    </div>
  );
}

export function CategoryShowcase({ collections }: { collections: Collection[] }) {
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const item = collections[active];
  const title = item.label;
  const story = item.blurb;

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
      <Hero destinations={collections} active={active} onSelect={select} />
      <section id="destinations" aria-labelledby="collection-heading" className="relative isolate scroll-mt-16 overflow-hidden bg-gradient-to-b from-cream via-cream to-sand/55 py-12 sm:py-20 lg:scroll-mt-24">
        <svg aria-hidden="true" viewBox="0 0 360 240" fill="none" stroke="currentColor" className="pointer-events-none absolute -top-5 -right-6 -z-10 w-64 text-gold/20 md:w-96">
          {[0, 1, 2, 3, 4].map((n) => <path key={n} transform={`translate(${n * 72} 0)`} d="M1 220V84a35 35 0 0 1 70 0v136M11 220V85a25 25 0 0 1 50 0v135M0 40l36-26 36 26M0 32 36 6l36 26" />)}
        </svg>
        <div className="mx-auto max-w-7xl px-5 md:px-12">
          <h2 id="collection-heading" className="mb-6 font-display text-3xl leading-tight font-semibold text-lapis md:mb-9 md:text-5xl">Journeys along the Nile</h2>
          <div className="hidden items-center gap-10 md:grid md:grid-cols-[1.12fr_1fr] lg:gap-16">
            <Link href={collectionHref(item)} aria-label={item.preview?.title ?? `Explore ${item.label} journeys`}
              className="group relative isolate block aspect-[5/4] cursor-pointer overflow-hidden rounded-[28px] border border-transparent bg-sand transition hover:border-gold hover:shadow-md active:opacity-90 focus-visible:outline-2 focus-visible:outline-gold">
              {collections.map((collection, index) => (
                <img key={collection.slug} src={collection.image} alt={active === index ? collection.label : ""} loading="lazy" decoding="async"
                  className={`absolute inset-0 -z-20 size-full object-cover motion-safe:transition-[opacity,scale] motion-safe:duration-500 motion-safe:group-hover:scale-105 ${index === active ? "opacity-100" : "opacity-0"}`} />
              ))}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0F2740]/90 via-transparent to-transparent" />
              <div className="absolute inset-x-7 bottom-6 space-y-2 text-cream">
                <CollectionFacts item={item} /><Pickup slug={item.slug} />
              </div>
            </Link>
            <div className="min-w-0">
              <div role="group" aria-label="Choose a destination" className="flex flex-wrap gap-x-3 border-b border-gold/35">
                {collections.map((collection, index) => (
                  <button key={collection.slug} type="button" aria-pressed={active === index} onClick={() => select(index)}
                    onPointerEnter={(event) => { if (event.pointerType === "mouse") select(index); }}
                    className={`min-h-12 border-b-2 text-sm font-semibold ${active === index ? "border-terracotta text-terracotta" : "border-transparent text-lapis"}`}>
                    {collection.label}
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
              <Link key={collection.slug} data-index={index} href={collectionHref(collection)} className="group relative isolate flex min-h-[27rem] basis-[94%] shrink-0 cursor-pointer snap-start flex-col justify-end overflow-hidden rounded-[28px] border border-transparent bg-sand p-5 text-cream transition hover:border-gold active:opacity-90 focus-visible:outline-2 focus-visible:outline-gold">
                <img src={collection.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 size-full object-cover" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0F2740] via-[#0F2740]/70 to-transparent" />
                <Pickup slug={collection.slug} />
                <h3 className="mt-3 font-display text-3xl font-bold">{collection.label}</h3>
                <p className="my-2 text-sm leading-relaxed">{collection.blurb}</p>
                <CollectionFacts item={collection} />
                <span className="mt-3 flex min-h-12 items-center gap-2 border-t border-gold/50 text-sm font-semibold">
                  {collection.preview?.title ?? `Explore ${collection.label} journeys`} <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
          <div className="no-scrollbar flex overflow-x-auto md:hidden" role="group" aria-label="Carousel progress">
            {collections.map((collection, index) => (
              <button key={collection.slug} type="button" aria-label={`Show ${collection.label}`} aria-pressed={active === index}
                onClick={() => select(index, true)} className="grid size-12 shrink-0 place-items-center">
                <span className={`h-1.5 rounded-full ${active === index ? "w-6 bg-terracotta" : "w-1.5 bg-lapis/45"}`} />
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
