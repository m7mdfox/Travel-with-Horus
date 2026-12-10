import { CategoryShowcase } from "@/components/category-showcase";
import { destinations } from "@/components/hero";
import { FeaturedJourneys } from "@/components/featured-journeys";
import { DahabiyaDifference, WhyHorus } from "@/components/why-horus";
import { TestimonialMarquee } from "@/components/testimonial-marquee";
import { AboutAswan, ContactBand } from "@/components/about-contact";
import { getTours, getReviews } from "@/lib/tours";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tours, reviews] = await Promise.all([getTours(), getReviews()]);
  const collections = destinations.map((slug) => {
    const journeys = tours.filter((tour) => tour.category === slug);
    const preview = journeys[0];
    return {
      slug, count: journeys.length,
      egp: journeys.length ? Math.min(...journeys.map((tour) => tour.priceEgp)) : 0,
      usd: journeys.length ? Math.min(...journeys.map((tour) => tour.priceUsd)) : 0,
      preview: preview ? { title: preview.title, slug: preview.slug, days: preview.durationDays } : null,
    };
  });

  return (
    <>
      <CategoryShowcase collections={collections} />
      <FeaturedJourneys tours={tours.filter((tour) => tour.featured).slice(0, 4)} />
      <WhyHorus />
      <DahabiyaDifference />
      <TestimonialMarquee reviews={reviews} />
      <AboutAswan />
      <ContactBand />
    </>
  );
}
