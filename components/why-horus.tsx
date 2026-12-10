"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowUpRight, Compass, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { SectionLabel } from "@/components/nubian-trim";
import { Reveal } from "@/components/reveal";

const stats = [
  { value: 14, suffix: "", label: "Local Aswani guides" },
  { value: 6, suffix: "", label: "Private dahabiyas" },
  { value: 2400, suffix: "+", label: "5-star journeys" },
  { value: 15, suffix: "", label: "Years on the Nile" },
];

const pillars = [
  {
    icon: Compass,
    title: "Aswani, not agency",
    text: "We are a small team from Aswan. Your guide lives ten minutes from the temple he shows you.",
  },
  {
    icon: ShieldCheck,
    title: "Honest, in two currencies",
    text: "Prices in EGP and USD, with entry fees, transfers and water included. No surprises at the dock.",
  },
  {
    icon: HeartHandshake,
    title: "Twelve travellers, never more",
    text: "Small groups mean quiet temple hours, real conversations and a boat that feels like yours.",
  },
  {
    icon: Leaf,
    title: "Kind to the river",
    text: "Reusable water, local cooks, fair crew wages and a share of every booking to village schools.",
  },
];

function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const reducedMotion = useReducedMotion();
  const finalValue = value.toLocaleString("en-US");
  const count = useMotionValue(0);
  const display = useTransform(count, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const controls = animate(count, value, { duration: 1.25, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, reducedMotion, value, count]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{finalValue}{suffix}</span>
      <span aria-hidden="true">
        <span className="hidden motion-reduce:inline">{finalValue}</span>
        <motion.span className="motion-reduce:hidden">{display}</motion.span>
        {suffix}
      </span>
    </span>
  );
}

export function WhyHorus() {
  return (
    <section className="relative overflow-hidden bg-lapis py-20 text-cream sm:py-28">
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#D4A03E_1px,transparent_1px)] [background-size:26px_26px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <Reveal>
              <SectionLabel light>Why travel with Horus</SectionLabel>
              <h2 className="mt-4 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.05] font-semibold">
                The Nile is our home.
                <span className="block text-gold">You are our guest.</span>
              </h2>
              <p className="mt-5 max-w-lg text-[14.5px] leading-relaxed text-cream/70">
                We started with one felucca and a borrowed Land Cruiser. Fifteen years later the
                promise is the same: a journey paced like the river, run by the families who live
                on its banks.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-y-8 sm:grid-cols-4 lg:grid-cols-2 lg:gap-x-6">
              {stats.map((stat, i) => (
                <Reveal key={stat.label} delay={i * 0.08}>
                  <div className="border-l border-gold/30 pl-4">
                    <div className="font-display text-[30px] leading-none font-semibold text-gold sm:text-[36px]">
                      <Counter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <p className="mt-2 text-[10px] font-semibold tracking-[0.22em] text-cream/55 uppercase">
                      {stat.label}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="relative">
            <Reveal y={40}>
              <div className="relative overflow-hidden rounded-sm border border-gold/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/dahabiya-deck.jpg"
                  alt="The deck of a Travel with Horus dahabiya at dusk"
                  loading="lazy"
                  className="aspect-[5/4] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-lapis/80 via-transparent to-transparent" />
                <blockquote className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="font-body text-[16px] leading-relaxed text-cream italic sm:text-[18px]">
                    “We do not sell Egypt. We lend you our river for a week.”
                  </p>
                  <footer className="mt-3 text-[9.5px] font-bold tracking-[0.32em] text-gold uppercase">
                    Horus Adel · Founder, Aswan
                  </footer>
                </blockquote>
              </div>
            </Reveal>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {pillars.slice(0, 2).map((p, i) => (
                <Reveal key={p.title} delay={0.1 + i * 0.08}>
                  <div className="rounded-sm border border-cream/10 bg-cream/[0.04] p-5">
                    <p.icon size={18} className="text-gold" />
                    <h3 className="mt-3 font-display text-[15px] font-semibold">{p.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/60">{p.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {pillars.slice(2).map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <div className="flex gap-4 rounded-sm border border-cream/10 bg-cream/[0.04] p-5">
                <p.icon size={20} className="mt-0.5 shrink-0 text-gold" />
                <div>
                  <h3 className="font-display text-[15px] font-semibold">{p.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-cream/60">{p.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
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
