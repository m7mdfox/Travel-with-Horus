"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, ShieldCheck } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/logo";
import { NubianBand } from "@/components/nubian-trim";

export function AdminLogin() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!pin.trim()) {
      setError("Enter the manager PIN.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          typeof data?.error === "string" ? data.error : "Sign in failed. Please try again.",
        );
        setBusy(false);
        return;
      }
      window.location.reload();
    } catch {
      setError("Network problem. Please try again.");
      setBusy(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-lapis">
      <div className="absolute inset-0 opacity-[0.16]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-nile.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-lapis via-lapis/95 to-[#123152]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-5 py-16 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-md overflow-hidden rounded-sm border border-gold/35 bg-cream shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]"
        >
          <NubianBand color="#D4A03E" background="#1E4D7B" />

          <div className="p-7 sm:p-9">
            <div className="flex items-center gap-4">
              <LogoMark size="xl" emblem zoom={1.3} />
              <Wordmark large />
            </div>

            <div className="mt-7 flex items-center gap-2 text-[9.5px] font-bold tracking-[0.3em] text-terracotta uppercase">
              <span className="h-px w-7 bg-terracotta/60" />
              Manager console
            </div>
            <h1 className="mt-2 font-display text-[27px] leading-tight font-semibold text-lapis">
              Welcome back, Horus.
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-lapis/60">
              Enter the manager PIN to open bookings, tours and departure seats.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-3">
              <label
                htmlFor="manager-pin"
                className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.24em] text-lapis/55 uppercase"
              >
                <Lock size={11} className="text-gold" /> Manager PIN
              </label>
              <input
                id="manager-pin"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                autoFocus
                value={pin}
                onChange={(event) => {
                  setPin(event.target.value);
                  setError(null);
                }}
                placeholder="••••"
                aria-invalid={!!error}
                className="w-full rounded-sm border border-lapis/20 bg-sand/40 px-4 py-3 text-center font-display text-[22px] tracking-[0.5em] text-lapis outline-none transition-colors placeholder:tracking-[0.4em] placeholder:text-lapis/25 focus:border-gold focus:ring-2 focus:ring-gold/25"
              />

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-[11.5px] text-terracotta"
                >
                  {error}
                </motion.p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-terracotta px-5 py-3.5 text-[10.5px] font-bold tracking-[0.22em] text-cream uppercase transition-colors hover:bg-lapis disabled:cursor-not-allowed disabled:opacity-70"
              >
                {busy ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Checking…
                  </>
                ) : (
                  <>
                    Enter dashboard <ArrowRight size={14} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-start gap-2 border-t border-gold/30 pt-4 text-[11px] leading-relaxed text-lapis/50">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-gold" />
              <span>
                Your session is a secure cookie and ends after 8 hours. Change the PIN in the
                project&apos;s <code className="text-lapis/70">.env</code> file.
              </span>
            </div>

            <Link
              href="/"
              className="mt-4 inline-block text-[10px] font-bold tracking-[0.2em] text-lapis/45 uppercase transition-colors hover:text-terracotta"
            >
              ← Back to the website
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
