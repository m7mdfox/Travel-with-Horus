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
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        solid ? "border-gold/35 bg-cream shadow-sm" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-5 sm:px-8 lg:h-24 2xl:max-w-[90rem]">
        <Link
          href="/"
          className="group flex items-center gap-2.5 sm:gap-3.5"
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
            className="hidden shrink-0 rounded-full bg-terracotta px-5 py-2.5 text-[11px] font-bold tracking-[0.18em] text-cream uppercase transition-colors hover:bg-lapis 2xl:inline-flex"
          >
            Plan a journey
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className={`inline-flex size-11 items-center justify-center rounded-full border transition-colors xl:hidden ${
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
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-gold/20 bg-cream xl:hidden"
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
