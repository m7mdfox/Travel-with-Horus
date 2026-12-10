"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? "glass border-b border-gold/25 shadow-[0_10px_40px_-30px_rgba(30,77,123,0.7)]" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-5 px-5 py-3 sm:px-8 lg:h-24">
        <Link
          href="/"
          className="group flex items-center gap-3.5"
          aria-label="Travel with Horus home"
        >
          <span className="transition-transform duration-500 group-hover:-rotate-6">
            <LogoMark size="nav" emblem />
          </span>
          <span className={solid ? "" : "text-cream"}>
            <span className={solid ? "text-lapis" : "text-cream"}>
              <Wordmark light={!solid} large />
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-4 lg:flex xl:gap-6">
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

        <div className="flex items-center gap-3">
          <span className="hidden h-4 w-px bg-current opacity-15 lg:block" />
          <BookingLookupButton tone={solid ? "dark" : "light"} />
          <div
            className={`relative hidden items-center rounded-full border p-1 sm:flex ${
              solid ? "border-lapis/20 bg-cream/60" : "border-cream/30 bg-white/10"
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
                className={`relative z-10 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.15em] transition-colors ${
                  currency === c
                    ? "text-cream"
                    : solid
                      ? "text-lapis/60 hover:text-lapis"
                      : "text-cream/70 hover:text-cream"
                }`}
              >
                {currency === c && (
                  <motion.span
                    layoutId="currency-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-terracotta"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {c}
              </button>
            ))}
          </div>

          <Link
            href="/tours"
            className="hidden rounded-full bg-terracotta px-5 py-2.5 text-[11px] font-bold tracking-[0.18em] text-cream uppercase transition-all hover:bg-lapis hover:shadow-[0_10px_30px_-12px_rgba(200,90,50,0.8)] md:inline-flex"
          >
            Plan a journey
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              solid ? "border-lapis/20 text-lapis" : "border-cream/30 text-cream"
            }`}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-gold/20 bg-cream/95 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-5">
              {links.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Link
                    href={link.href}
                    className="block border-b border-lapis/10 py-3 font-display text-lg text-lapis"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <BookingLookupButton tone="dark" variant="menu" />
              <div className="mt-4 flex items-center gap-2">
                {(["EGP", "USD"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`rounded-full border px-4 py-2 text-[11px] font-bold tracking-widest ${
                      currency === c
                        ? "border-terracotta bg-terracotta text-cream"
                        : "border-lapis/25 text-lapis/70"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
