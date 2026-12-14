import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL, INSTAGRAM_URL, WHATSAPP_URL } from "@/lib/contact";
import { ArrowUpRight, Clock, Globe2, Mail, MapPin, Phone } from "lucide-react";
import { CATEGORY_META } from "@/lib/format";
import { NubianBand, NubianTrim, SectionLabel } from "@/components/nubian-trim";
import { Reveal } from "@/components/reveal";

export function AboutAswan() {
  return (
    <section id="about" className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <Reveal y={36}>
            <div className="relative">
              <div className="absolute -top-4 -left-4 h-24 w-24 border-t border-l border-gold/60" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/nubia.jpg"
                alt="Painted Nubian houses on the bank of the Nile near Aswan"
                loading="lazy"
                className="aspect-[4/5] w-full rounded-sm object-cover sm:aspect-[5/5]"
              />
              <div className="absolute right-4 bottom-4 max-w-[190px] rounded-sm bg-cream/95 p-4 backdrop-blur">
                <p className="font-display text-[13px] leading-snug font-semibold text-lapis">
                  Our office is a rooftop on the Corniche.
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-lapis/55">
                  Come for tea and karkade before you sail.
                </p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <SectionLabel>About Aswan</SectionLabel>
              <h2 className="mt-4 font-display text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.08] font-semibold text-lapis">
                Egypt&apos;s warmest city,
                <span className="block">and its oldest door.</span>
              </h2>
              <p className="mt-5 text-[14.5px] leading-relaxed text-lapis/70">
                Aswan sits where the Nile narrows and Nubia begins. Here the river is clear enough
                to see the sand beneath it, granite islands hold temples that were moved stone by
                stone, and the pace drops to the speed of a felucca sail.
              </p>
              <p className="mt-4 text-[14.5px] leading-relaxed text-lapis/70">
                We were born here. Our guides speak Arabic, Nubian and English, and they will tell
                you which temple to see at dawn, where to drink the best tea, and why the wind
                always comes from the north.
              </p>
            </Reveal>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {Object.entries(CATEGORY_META).slice(0, 4).map(([slug, meta], i) => (
                <Reveal key={slug} delay={i * 0.06}>
                  <Link
                    href={`/tours?category=${slug}`}
                    className="group flex items-center justify-between border-b border-lapis/15 py-3 transition-colors hover:border-terracotta"
                  >
                    <span className="text-[12px] font-bold tracking-[0.18em] text-lapis/75 uppercase group-hover:text-terracotta">
                      {meta.label}
                    </span>
                    <ArrowUpRight size={14} className="text-gold transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactBand() {
  return (
    <section id="contact" className="relative scroll-mt-24 bg-terracotta text-cream">
      <NubianBand color="#D4A03E" background="#FDF9F0" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <Reveal>
          <SectionLabel light>Start the conversation</SectionLabel>
          <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.05] font-semibold">
            Tell us the river
            <span className="block text-cream/80">you want to see.</span>
          </h2>
          <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-cream/80">
            A private journey, a dahabiya for your family, or one perfect sunrise at Philae — write
            to us and we will build the days around you.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3.5 text-[11px] font-bold tracking-[0.2em] text-terracotta uppercase transition-colors hover:bg-gold hover:text-lapis"
            >
              Chat on WhatsApp
              <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href={CONTACT_MAILTO}
              className="inline-flex items-center gap-2 rounded-full border border-cream/40 px-6 py-3.5 text-[11px] font-bold tracking-[0.2em] text-cream uppercase transition-colors hover:border-cream hover:bg-cream/10"
            >
              <Mail size={14} />
              Email us
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border border-cream/40 px-6 text-[11px] font-bold tracking-[0.2em] text-cream uppercase hover:bg-cream/10">
              Instagram <ArrowUpRight size={14} className="ml-2" aria-hidden="true" />
            </a>
          </div>

          <NubianTrim className="mt-10 text-cream/60" color="#F5E6CC" />
        </Reveal>

        <Reveal delay={0.12}>
          <div className="space-y-5 rounded-sm border border-cream/25 bg-lapis/25 p-6 backdrop-blur-sm sm:p-8">
            {[
              { icon: MapPin, label: "Office", value: "Corniche El Nil, Aswan 81511, Egypt" },
              { icon: Phone, label: "Concierge", value: <a href={CONTACT_TEL} className="hover:underline">{CONTACT_PHONE}</a> },
              { icon: Mail, label: "Email", value: <a href={CONTACT_MAILTO} className="wrap-anywhere hover:underline">{CONTACT_EMAIL}</a> },
              { icon: Clock, label: "Hours", value: "Daily, 8:00 – 22:00 EET" },
              { icon: Globe2, label: "Languages", value: "English · Arabic · Nubian · French" },
            ].map((row) => (
              <div key={row.label} className="flex items-start gap-4">
                <row.icon size={16} className="mt-0.5 shrink-0 text-gold" />
                <div>
                  <p className="text-[9px] font-bold tracking-[0.3em] text-cream/55 uppercase">
                    {row.label}
                  </p>
                  <p className="mt-0.5 text-[13.5px] text-cream/90">{row.value}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
