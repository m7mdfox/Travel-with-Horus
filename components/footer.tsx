import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL, INSTAGRAM_URL } from "@/lib/contact";
import { LogoMark } from "@/components/logo";
import { NubianBand } from "@/components/nubian-trim";
import { CATEGORY_META } from "@/lib/format";
import { Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative bg-[linear-gradient(100deg,rgba(15,39,64,.95),rgba(30,77,123,.85)),url('/images/felucca.jpg')] bg-cover bg-center text-cream">
      <NubianBand color="#D4A03E" />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <LogoMark size="xl" emblem zoom={1.3} />
            <span className="font-display text-xl leading-tight font-semibold tracking-[0.14em] uppercase sm:text-2xl">
              Travel with <span className="text-gold">Horus</span>
            </span>
          </div>
          <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-cream/65">
            A small Aswan company leading private journeys through Nubia, Luxor and the Nile.
            Locally owned, locally guided, since 2011.
          </p>
          <div className="mt-6 flex items-center gap-3 text-cream/60">
            <MapPin size={14} className="text-gold" />
            <span className="text-[12px] tracking-wide">Corniche El Nil, Aswan, Egypt</span>
          </div>
        </div>

        <div>
          <h3 className="text-[10px] font-bold tracking-[0.35em] text-gold uppercase">Journeys</h3>
          <ul className="mt-5 space-y-3 text-[13px] text-cream/70">
            {Object.entries(CATEGORY_META).map(([slug, meta]) => (
              <li key={slug}>
                <Link href={`/tours?category=${slug}`} className="transition-colors hover:text-gold">
                  {meta.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[10px] font-bold tracking-[0.35em] text-gold uppercase">Company</h3>
          <ul className="mt-5 space-y-3 text-[13px] text-cream/70">
            <li>
              <Link href="/tours" className="transition-colors hover:text-gold">
                All tours
              </Link>
            </li>
            <li>
              <Link href="/#about" className="transition-colors hover:text-gold">
                About Aswan
              </Link>
            </li>
            <li>
              <Link href="/#contact" className="transition-colors hover:text-gold">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/admin" className="transition-colors hover:text-gold">
                Admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[10px] font-bold tracking-[0.35em] text-gold uppercase">Concierge</h3>
          <ul className="mt-5 space-y-3 text-[13px] text-cream/70">
            <li className="flex items-center gap-2">
              <Phone size={13} className="text-gold" />
              <a href={CONTACT_TEL} className="hover:text-gold">
                {CONTACT_PHONE}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={13} className="text-gold" />
              <a href={CONTACT_MAILTO} className="min-w-0 wrap-anywhere hover:text-gold">
                {CONTACT_EMAIL}
              </a>
            </li>
            <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-gold">Instagram</a></li>
          </ul>
          <p className="mt-6 text-[11px] leading-relaxed text-cream/45">
            Replies in under an hour, 8am – 10pm EET.
          </p>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-[10.5px] tracking-[0.15em] text-cream/40 uppercase sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} Travel with Horus · Aswan, Egypt</span>
          <span className="flex items-center gap-4">
            <span>Licence 2214 · Egyptian Ministry of Tourism</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
