"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Star } from "lucide-react";
import { TourFinder } from "@/components/tour-finder";

const ease = [0.16, 1, 0.3, 1] as const;
const words = ["Aswan", "Nubia", "Luxor", "Dahabiya"];

const dust = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 16) % 78,
  size: 2 + (i % 3),
  duration: 12 + (i % 7) * 2.4,
  delay: (i % 9) * 1.5,
  drift: i % 2 === 0 ? 46 : -34,
}));

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section
      ref={ref}
      className="hero-grain relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-lapis pt-28"
    >
      <motion.div style={{ y: imageY }} className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-nile.jpg"
          alt="Feluccas sailing the Nile near Aswan at golden hour"
          className="animate-slow-zoom h-full w-full object-cover"
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-b from-lapis/85 via-lapis/35 to-lapis/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-lapis/75 via-lapis/15 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(212,160,62,0.28),transparent_60%)]" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {dust.map((d, i) => (
          <span
            key={i}
            className="dust absolute rounded-full bg-gold/70"
            style={{
              left: `${d.left}%`,
              top: `${d.top}%`,
              width: d.size,
              height: d.size,
              boxShadow: "0 0 8px rgba(212,160,62,0.8)",
              ["--duration" as string]: `${d.duration}s`,
              ["--delay" as string]: `${d.delay}s`,
              ["--drift-x" as string]: `${d.drift}px`,
            }}
          />
        ))}
      </div>

      <motion.div
        style={{ y: contentY, opacity: fade }}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-10 sm:px-8"
      >
        <div className="max-w-3xl text-cream">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.11, delayChildren: 0.15 } } }}
            className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            {words.map((word, i) => (
              <motion.span
                key={word}
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
                }}
                className="flex items-center gap-3 text-[10px] font-bold tracking-[0.4em] uppercase"
              >
                <span className={i === 3 ? "text-gold" : "text-cream/75"}>{word}</span>
                {i < words.length - 1 && <span className="text-gold/60">•</span>}
              </motion.span>
            ))}
          </motion.div>

          <h1 className="font-display text-[clamp(2.6rem,7.2vw,5.4rem)] leading-[0.94] font-semibold tracking-[0.01em] uppercase">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "110%", rotate: 3 }}
                animate={{ y: "0%", rotate: 0 }}
                transition={{ duration: 1.1, ease, delay: 0.25 }}
                className="block"
              >
                Sail the Nile
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span
                initial={{ y: "110%", rotate: 3 }}
                animate={{ y: "0%", rotate: 0 }}
                transition={{ duration: 1.1, ease, delay: 0.4 }}
                className="block"
              >
                like a <span className="text-shimmer">local</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.75, ease }}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-cream/85 sm:text-base"
          >
            Private journeys through Aswan, Nubia and Luxor, and slow days aboard our
            dahabiyas. Guided by Aswanis, paced for the river, capped at twelve travellers.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
            className="mt-7 flex flex-wrap items-center gap-5"
          >
            <Link
              href="/tours"
              className="group inline-flex items-center gap-3 rounded-full bg-cream px-7 py-3.5 text-[11px] font-bold tracking-[0.22em] text-lapis uppercase transition-colors hover:bg-gold"
            >
              Explore journeys
              <ArrowDown size={14} className="-rotate-90 transition-transform group-hover:translate-x-1" />
            </Link>
            <div className="flex items-center gap-2 text-[12px] text-cream/80">
              <span className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={12} className="fill-gold text-gold" />
                ))}
              </span>
              <span className="tracking-wide">4.9 · 443 traveller reviews</span>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.05, ease }}
          className="mt-10"
        >
          <TourFinder />
        </motion.div>
      </motion.div>

      <div className="absolute right-5 bottom-10 hidden items-center gap-3 text-cream/50 xl:flex">
        <span className="text-[9px] tracking-[0.4em] uppercase [writing-mode:vertical-rl]">Scroll</span>
        <motion.span
          animate={{ height: [8, 42, 8] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-px bg-gradient-to-b from-gold to-transparent"
        />
      </div>
    </section>
  );
}
