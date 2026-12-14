import { CategoryShowcase } from "@/components/category-showcase";
import { categoryOptions } from "@/lib/format";
import { FeaturedJourneys } from "@/components/featured-journeys";
import { DahabiyaDifference, WhyHorus } from "@/components/why-horus";
import { TestimonialMarquee } from "@/components/testimonial-marquee";
import { AboutAswan, ContactBand } from "@/components/about-contact";
import { getTours, getReviews } from "@/lib/tours";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tours, reviews] = await Promise.all([getTours(), getReviews()]);
  const collections = categoryOptions(tours).map((meta) => {
    const { slug } = meta;
    const journeys = tours.filter((tour) => tour.category === slug);
    const preview = journeys[0];
    const priced = journeys.filter((tour) => tour.priceEgp > 0 || tour.priceUsd > 0);
    return {
      ...meta, count: journeys.length,
      egp: priced.length ? Math.min(...priced.map((tour) => tour.priceEgp)) : 0,
      usd: priced.length ? Math.min(...priced.map((tour) => tour.priceUsd)) : 0,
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
