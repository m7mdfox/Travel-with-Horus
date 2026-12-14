import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star, Users } from "lucide-react";
import { BookingWidget } from "@/components/booking-widget";
import { PhotoGallery } from "@/components/photo-gallery";
import { tomorrowInEgypt } from "@/lib/travel-date";
import { TourCard } from "@/components/tour-card";
import { Reveal } from "@/components/reveal";
import { NubianBand } from "@/components/nubian-trim";
import { CATEGORY_META } from "@/lib/format";
import { getTourBySlug, getTours } from "@/lib/tours";

export const dynamic = "force-dynamic";

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tour, allTours] = await Promise.all([getTourBySlug(slug), getTours()]);
  if (!tour) notFound();

  const meta = CATEGORY_META[tour.category];
  const related = allTours.filter((t) => t.id !== tour.id && t.category === tour.category).slice(0, 2);
  const others = allTours.filter((t) => t.id !== tour.id && t.category !== tour.category).slice(0, 2);
  const suggestions = [...related, ...others].slice(0, 3);
  const galleryImages = [tour.heroImage, ...tour.gallery.filter((src) => src !== tour.heroImage)];

  return (
    <>
      <section className="relative overflow-hidden bg-lapis pt-32 pb-14 text-cream sm:pt-40">
        <div className="absolute inset-0 opacity-35">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tour.heroImage} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-lapis/95 via-lapis/75 to-lapis" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <Link
            href="/tours"
            className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.28em] text-cream/70 uppercase transition-colors hover:text-gold"
          >
            <ArrowLeft size={13} /> All journeys
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-[9px] font-bold tracking-[0.26em] uppercase">
            <Link
              href={`/tours?category=${encodeURIComponent(tour.category)}`}
              className="rounded-full border border-gold/50 px-3 py-1 text-gold transition-colors hover:bg-gold/10"
            >
              {meta?.label ?? tour.category}
            </Link>
            <span className="rounded-full border border-cream/25 px-3 py-1 text-cream/70">
              {tour.durationDays} days
            </span>
            <span className="flex items-center gap-1 rounded-full border border-cream/25 px-3 py-1 text-cream/70">
              <Users size={10} /> Max {tour.maxGroup} guests
            </span>
            <span className="flex items-center gap-1 rounded-full border border-cream/25 px-3 py-1 text-cream/70">
              <Star size={10} className="fill-gold text-gold" /> {tour.rating.toFixed(1)} ({tour.reviewCount})
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.03] font-semibold">
            {tour.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-cream/75">{tour.tagline}</p>
          <a href="#booking" className="mt-4 inline-flex min-h-12 items-center rounded-md bg-terracotta px-4 font-semibold text-cream lg:hidden">
            Book this journey
          </a>
        </div>
      </section>

      <NubianBand color="#D4A03E" background="#1E4D7B" />

      <section className="bg-cream py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.65fr_1fr] lg:gap-14">
          <div>
            <Reveal>
              <PhotoGallery images={galleryImages} title={tour.title} />
            </Reveal>

            <Reveal className="mt-10">
              <h2 className="font-display text-2xl font-semibold text-lapis">Overview</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-lapis/75">{tour.description}</p>
            </Reveal>

            {tour.itinerary.length > 0 && (
              <section className="mt-9">
                <h2 className="font-display text-2xl font-semibold text-lapis">Day-by-day itinerary</h2>
                <div className="mt-4 divide-y divide-gold/35 border-y border-gold/35">
                  {tour.itinerary.map(({ day, title, description }) => (
                    <details key={day} open={day === tour.itinerary[0].day || undefined}>
                      <summary className="min-h-12 cursor-pointer py-3 font-semibold text-lapis">Day {day} · {title}</summary>
                      <p className="pb-4 text-sm leading-relaxed text-lapis/85">{description}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
            {tour.inclusions.length > 0 && (
              <section className="mt-9">
                <h2 className="font-display text-2xl font-semibold text-lapis">What’s included</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-lapis/85">
                  {tour.inclusions.map((inclusion, index) => <li key={index}>{inclusion}</li>)}
                </ul>
              </section>
            )}
          </div>

          <aside id="booking" className="min-w-0 scroll-mt-24 lg:self-start">
            <BookingWidget tour={tour} tomorrowISO={tomorrowInEgypt()} />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[9.5px] font-semibold tracking-[0.14em] text-lapis/45 uppercase">
              <span>No hidden fees</span>
              <span className="h-3 w-px bg-lapis/15" />
              <span>Free date changes</span>
              <span className="h-3 w-px bg-lapis/15" />
              <span>Locally owned</span>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-sand/40 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="font-display text-2xl font-semibold text-lapis">You may also love</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((suggestion, i) => (
              <TourCard key={suggestion.id} tour={suggestion} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
