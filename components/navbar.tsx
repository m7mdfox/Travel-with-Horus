"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LogoMark, Wordmark } from "@/components/logo";
import { useCurrency } from "@/components/currency-provider";
import { BookingLookupButton } from "@/components/booking-lookup-modal";

const links = [
  { label: "Home", href: "/" },
  { label: "Tours", href: "/tours" },
  { label: "Dahabiya", href: "/tours?category=dahabiya" },
  { label: "Custom Trip", href: "/tailor-made" },
  { label: "About Aswan", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();
  const reducedMotion = useReducedMotion();

  const onHome = pathname === "/";
  const solid = scrolled || !onHome || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-gold/35 bg-cream transition-colors duration-300 ${
        solid ? "shadow-sm" : "xl:border-transparent xl:bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-5 sm:px-8 lg:h-24 2xl:max-w-[90rem]">
        <Link
          href="/"
          className="group flex min-h-11 min-w-0 items-center gap-1.5 sm:gap-3.5"
          onClick={() => setOpen(false)}
          aria-label="Travel with Horus home"
        >
          <span className="transition-transform duration-500 group-hover:-rotate-6">
            <LogoMark size="nav" emblem />
          </span>
          <span className="font-display text-[12px] leading-tight font-semibold text-lapis sm:hidden">
            <span className="block">Travel with</span>
            <span className="block text-sm tracking-wider">Horus</span>
          </span>
          <span className="hidden sm:max-xl:inline">
            <Wordmark large />
          </span>
          <span className="hidden xl:inline">
            <Wordmark light={!solid} large />
          </span>
        </Link>

        <nav className="hidden items-center gap-4 xl:flex 2xl:gap-5">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`link-underline text-[12px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase transition-colors ${
                solid
                  ? "text-lapis/80 hover:text-terracotta"
                  : "text-cream/85 hover:text-gold"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden h-4 w-px bg-current opacity-15 xl:block" />
          <div className="hidden xl:block"><BookingLookupButton tone={solid ? "dark" : "light"} /></div>
          <div
            className={`flex items-center rounded-full border ${
              solid ? "border-lapis/20 bg-sand/25" : "border-lapis/20 bg-sand/25 xl:border-cream/45 xl:bg-lapis/60"
            }`}
            role="group"
            aria-label="Currency"
          >
            {(["EGP", "USD"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                aria-pressed={currency === c}
                className={`min-h-11 min-w-11 rounded-full px-1.5 text-[10px] font-bold tracking-wider transition-colors sm:px-2.5 ${
                  currency === c
                    ? "bg-lapis text-cream"
                    : solid
                      ? "text-lapis/60 hover:text-lapis"
                      : "text-lapis hover:text-terracotta xl:text-cream"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <Link
            href="/tours"
            className="hidden shrink-0 rounded-full bg-terracotta px-5 py-2.5 text-[11px] font-bold tracking-[0.18em] text-cream uppercase transition-colors hover:bg-lapis 2xl:inline-flex"
          >
            Plan a journey
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex size-11 items-center justify-center rounded-full border border-lapis/20 text-lapis transition-colors hover:bg-sand xl:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={reducedMotion ? false : { y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 1 } : { y: -8, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-68px)] overflow-y-auto overscroll-contain border-t border-gold/35 bg-cream shadow-lg sm:max-h-[calc(100dvh-5rem)] lg:max-h-[calc(100dvh-6rem)] xl:hidden"
          >
            <div className="flex flex-col px-5 py-3">
              <BookingLookupButton tone="dark" variant="menu" />
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center border-b border-lapis/10 py-2 font-display text-base text-lapis hover:text-terracotta"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
