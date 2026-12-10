import { Hero } from "@/components/hero";
import { CategoryShowcase } from "@/components/category-showcase";
import { FeaturedJourneys } from "@/components/featured-journeys";
import { DahabiyaDifference, WhyHorus } from "@/components/why-horus";
import { TestimonialMarquee } from "@/components/testimonial-marquee";
import { AboutAswan, ContactBand } from "@/components/about-contact";
import { NubianBand } from "@/components/nubian-trim";
import { getTours, getReviews } from "@/lib/tours";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tours, reviews] = await Promise.all([getTours(), getReviews()]);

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

      <NubianBand background="#1E4D7B" />
      <CategoryShowcase tours={tours} />

      <FeaturedJourneys tours={tours.filter((tour) => tour.featured).slice(0, 4)} />

      <NubianBand background="#1E4D7B" />
      <WhyHorus />
      <NubianBand background="#FDF9F0" />
      <DahabiyaDifference />
      <TestimonialMarquee reviews={reviews} />

      <AboutAswan />

      <ContactBand />

      <NubianBand color="#1E4D7B" background="#C85A32" />
    </>
  );
}
