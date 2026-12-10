import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/reveal";

const promises = [
  { number: "100%", title: "Local Aswani Hosts", text: "Explore the islands with guides who grew up on these banks." },
  { number: "Max 12", title: "Guests", text: "Small groups leave room for a quiet temple visit and conversation on deck." },
  { number: "Airport-to-Nile", title: "Care", text: "Your local host meets you at your Aswan or Luxor arrival and takes care of the journey onward." },
];

export function WhyHorus() {
  return (
    <section className="bg-gradient-to-b from-cream via-sand/75 to-cream px-5 py-14 md:px-12 md:py-20">
      <div className="mx-auto max-w-6xl border-y border-gold/35 py-9 md:py-12">
        <h2 className="font-display text-3xl font-semibold text-lapis md:text-4xl">In local hands</h2>
        <Stagger className="mt-8 grid gap-7 md:grid-cols-3 md:gap-10">
          {promises.map(({ number, title, text }) => (
            <StaggerItem key={title}>
              <h3 className="font-display text-lapis">
                <span className="block text-[clamp(1.8rem,3.5vw,3.4rem)] leading-tight font-semibold text-terracotta">{number}</span>
                <span className="mt-1 block text-lg">{title}</span>
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-lapis/85">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function DahabiyaDifference() {
  return (
    <section className="bg-cream px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-7xl border-y border-gold/65 md:grid-cols-[1.1fr_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/dahabiya.jpg" alt="A dahabiya sailing the Nile" loading="lazy" decoding="async" className="aspect-[4/3] size-full object-cover md:aspect-auto" />
        <div className="flex flex-col items-start justify-center bg-sand/40 px-5 py-10 sm:p-12 lg:p-16">
          <h2 className="max-w-lg font-display text-[clamp(1.8rem,3.5vw,3rem)] leading-tight font-semibold text-lapis">
            The Dahabiya &amp; Aswan Difference
          </h2>
          <p className="mt-5 max-w-prose leading-relaxed text-lapis/85">
            Sail under canvas with your own crew, stop at quiet riverbanks, and explore
            temples and Nubian villages with the Aswani guides who call this stretch of the Nile home.
          </p>
          <Link href="/tours?category=dahabiya" className="mt-6 inline-flex min-h-11 items-center gap-2 border-b border-gold font-semibold text-lapis hover:text-terracotta">
            Explore dahabiya cruises <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
