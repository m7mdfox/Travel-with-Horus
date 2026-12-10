"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Ship } from "lucide-react";
import { CATEGORY_META } from "@/lib/format";
import { SectionLabel } from "@/components/nubian-trim";
import { Reveal } from "@/components/reveal";

const order = ["aswan", "nubia", "luxor", "dahabiya"];

function CategoryCard({ slug, index }: { slug: string; index: number }) {
  const meta = CATEGORY_META[slug];
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => {
        px.set(0);
        py.set(0);
      }}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative"
    >
      <Link
        href={`/tours?category=${slug}`}
        className="relative block aspect-[3/4] overflow-hidden rounded-sm border border-gold/40 bg-lapis"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={meta.image}
          alt={`${meta.label} journeys`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition-all duration-[1.2s] ease-out group-hover:scale-110 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-lapis via-lapis/35 to-lapis/5 transition-opacity duration-500 group-hover:from-lapis/95" />

        <div className="nubian-trim absolute inset-x-0 top-0 h-3 opacity-70 transition-opacity group-hover:opacity-100" />

        <div className="absolute inset-x-0 bottom-0 p-5 text-cream sm:p-6">
          <span className="mb-3 block text-[9px] font-bold tracking-[0.4em] text-gold/90 uppercase">
            0{index + 1} — Collection
          </span>
          <h3 className="font-display text-[26px] leading-none font-semibold uppercase">
            {meta.label}
          </h3>
          <p className="mt-3 max-h-0 overflow-hidden text-[13px] leading-relaxed text-cream/80 transition-all duration-500 group-hover:max-h-24">
            {meta.blurb}
          </p>
          <span className="mt-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.25em] uppercase text-gold">
            View journeys
            <ArrowUpRight
              size={13}
              className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export function CategoryShowcase() {
  return (
    <section className="relative bg-cream py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-xl">
            <SectionLabel>Four ways to meet the Nile</SectionLabel>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] font-semibold text-lapis">
              Choose your Egypt
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-[14px] leading-relaxed text-lapis/65">
              Each collection is run by guides who grew up beside these temples and villages.
              Same care, very different riverside.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {order.map((slug, i) => (
            <CategoryCard key={slug} slug={slug} index={i} />
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-4 flex flex-col gap-5 rounded-sm border border-gold/50 bg-sand/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-4">
              <Ship size={26} className="mt-0.5 shrink-0 text-terracotta" strokeWidth={1.4} />
              <div>
                <h3 className="font-display text-[19px] leading-snug font-semibold text-lapis">
                  Charter a dahabiya, or build your own week
                </h3>
                <p className="mt-1 max-w-lg text-[13px] leading-relaxed text-lapis/65">
                  A private sailboat with your own crew and cook, or a tailor-made route across
                  Nubia and Luxor. Tell us the month and we plan the rest.
                </p>
              </div>
            </div>
            <Link
              href="/tailor-made"
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3 text-[10.5px] font-bold tracking-[0.18em] text-cream uppercase transition-colors hover:bg-lapis"
            >
              Start a custom trip
              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
