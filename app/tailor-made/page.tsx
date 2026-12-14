import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL } from "@/lib/contact";
import { ArrowLeft, Compass, Moon, Sailboat, Sunrise } from "lucide-react";
import { NubianBand, NubianTrim, SectionLabel } from "@/components/nubian-trim";
import { TailorMadeForm } from "@/components/tailor-made-form";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Tailor-Made Journey & Private Dahabiya Charter | Travel with Horus",
  description:
    "Build a private Nile journey or charter a dahabiya with your own crew. Tell us your month, your pace and your interests. Horus replies with a proposal in 24 hours.",
};

const perks = [
  { icon: Sailboat, label: "Your own dahabiya", text: "Crew, cook and captain. No shared deck." },
  { icon: Compass, label: "Your route", text: "Aswan, Nubia, Luxor or the quiet bends between." },
  { icon: Sunrise, label: "Your pace", text: "Early temples, long lunches, sleeps on deck." },
  { icon: Moon, label: "Your evenings", text: "Candlelit dinners and Nubian music on request." },
];

export default function TailorMadePage() {
  return (
    <div className="bg-cream">
      {/* Hero */}
      <section className="relative overflow-hidden bg-lapis pt-28 pb-16 text-cream sm:pt-36 sm:pb-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/dahabiya.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-lapis/85 via-lapis/75 to-lapis" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.24em] text-cream/60 uppercase transition-colors hover:text-gold"
          >
            <ArrowLeft size={12} /> Home
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-end">
            <Reveal>
              <SectionLabel light>Bespoke journeys</SectionLabel>
              <h1 className="mt-4 font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.03] font-semibold">
                Tailor-made journey
                <span className="block text-gold">&amp; private dahabiya charter.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-cream/75">
                The Nile is 6,650 km long. Your week should not look like anyone else&apos;s. Tell
                us when you come, what you love and how you like to sleep. Horus and our Aswani
                guides build the rest around you.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="grid grid-cols-2 gap-3">
                {perks.map((perk) => (
                  <div
                    key={perk.label}
                    className="rounded-sm border border-cream/20 bg-cream/5 p-4 backdrop-blur-sm"
                  >
                    <perk.icon size={16} className="text-gold" />
                    <p className="mt-2.5 text-[11px] font-bold tracking-[0.14em] uppercase">
                      {perk.label}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-snug text-cream/60">{perk.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <NubianBand color="#D4A03E" background="#1E4D7B" />

      {/* Form */}
      <section id="inquiry" className="relative scroll-mt-24 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-start lg:gap-14">
            <div className="lg:sticky lg:top-32">
              <SectionLabel>Three minutes</SectionLabel>
              <h2 className="mt-4 font-display text-[clamp(1.7rem,3.4vw,2.4rem)] leading-[1.08] font-semibold text-lapis">
                Tell us your Nile.
              </h2>
              <p className="mt-4 text-[14px] leading-relaxed text-lapis/70">
                Choose the places that pull you. Mix Asuwan temples with a Nubian village and three
                slow days under sail. Nothing is fixed until you say yes.
              </p>

              <ol className="mt-7 space-y-4">
                {[
                  "We read your note, usually within the hour.",
                  "Horus replies with a route, a dahabiya and a price.",
                  "You refine it with us on WhatsApp. Then we hold the boat.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/60 font-display text-[11px] font-semibold text-terracotta">
                      {index + 1}
                    </span>
                    <p className="text-[13px] leading-relaxed text-lapis/65">{step}</p>
                  </li>
                ))}
              </ol>

              <NubianTrim className="mt-8 max-w-xs text-gold" height={10} />

              <p className="mt-5 text-[12px] leading-relaxed text-lapis/50">
                Prefer to talk now? Write to{" "}
                <a href={CONTACT_MAILTO} className="text-terracotta hover:underline">
                  {CONTACT_EMAIL}
                </a>{" "}
                or call <a href={CONTACT_TEL} className="text-terracotta hover:underline">{CONTACT_PHONE}</a>.
              </p>
            </div>

            <TailorMadeForm />
          </div>
        </div>
      </section>

      <NubianBand color="#C85A32" background="#1E4D7B" />
    </div>
  );
}
