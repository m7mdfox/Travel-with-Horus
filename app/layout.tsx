import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CurrencyProvider } from "@/components/currency-provider";
import { SiteChrome } from "@/components/site-chrome";

const cinzel = localFont({
  src: [{ path: "../public/fonts/cinzel-400.woff2", weight: "400 700", style: "normal" }],
  variable: "--font-cinzel",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const lora = localFont({
  src: [
    { path: "../public/fonts/lora-400.woff2", weight: "400 600", style: "normal" },
    { path: "../public/fonts/lora-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-lora",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: "Travel with Horus — Private Journeys in Aswan, Nubia, Luxor & the Nile",
  description:
    "Aswan-based journeys by local guides: Nubian village stays, Luxor temples, and private dahabiya Nile cruises. Small groups, honest prices in EGP and USD.",
  keywords: [
    "Aswan tours",
    "Nubia tours",
    "Luxor tours",
    "dahabiya Nile cruise",
    "Egypt private tours",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${lora.variable}`}>
      <body className="min-h-screen bg-cream font-body text-lapis antialiased">
        <CurrencyProvider>
          <SiteChrome>{children}</SiteChrome>
        </CurrencyProvider>
      </body>
    </html>
  );
}
