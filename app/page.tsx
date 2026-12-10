import { Hero } from "@/components/hero";
import { CategoryShowcase } from "@/components/category-showcase";
import { FeaturedJourneys } from "@/components/featured-journeys";
import { WhyHorus } from "@/components/why-horus";
import { TestimonialMarquee } from "@/components/testimonial-marquee";
import { AboutAswan, ContactBand } from "@/components/about-contact";
import { NubianBand, NubianTrim } from "@/components/nubian-trim";
import { getFeaturedTours, getReviews } from "@/lib/tours";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tours, reviews] = await Promise.all([getFeaturedTours(), getReviews()]);

  return (
    <>
      <Hero />

      <div className="bg-lapis py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 text-[9px] font-bold tracking-[0.34em] text-cream/60 uppercase sm:justify-between sm:px-8">
          <span>Private departures</span>
          <span className="text-gold">◆</span>
          <span>Nubian guides</span>
          <span className="text-gold">◆</span>
          <span>Dahabiya sailing</span>
          <span className="text-gold">◆</span>
          <span>Max 12 travellers</span>
          <span className="text-gold">◆</span>
          <span>Since 2011</span>
        </div>
      </div>

      <CategoryShowcase />

      <FeaturedJourneys tours={tours} />

      <WhyHorus />

      <div className="bg-cream pt-12">
        <NubianTrim className="mx-auto max-w-3xl px-6 text-gold" height={12} />
      </div>

      <TestimonialMarquee reviews={reviews} />

      <AboutAswan />

      <ContactBand />

      <NubianBand color="#1E4D7B" background="#C85A32" />
    </>
  );
}
