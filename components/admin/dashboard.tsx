"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Compass,
  Database,
  LayoutDashboard,
  Loader2,
  LogOut,
  RefreshCw,
  Ship,
  Sparkles,
  Ticket,
} from "lucide-react";
import { LogoMark, Wordmark } from "@/components/logo";
import { BookingsManager } from "@/components/admin/bookings-manager";
import { ToursManager } from "@/components/admin/tours-manager";
import { DeparturesManager } from "@/components/admin/departures-manager";
import { InquiriesManager } from "@/components/admin/inquiries-manager";
import {
  amount,
  departureStatusMeta,
  shortDate,
  type AdminBooking,
  type AdminInquiry,
  type AdminTour,
} from "@/components/admin/types";

type Tab = "bookings" | "inquiries" | "tours" | "seats";

export function AdminDashboard() {
  const [tours, setTours] = useState<AdminTour[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [tab, setTab] = useState<Tab>("bookings");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    try {
      const [toursResponse, bookingsResponse, inquiriesResponse] = await Promise.all([
        fetch("/api/admin/tours", { cache: "no-store" }),
        fetch("/api/admin/bookings", { cache: "no-store" }),
        fetch("/api/admin/inquiries", { cache: "no-store" }),
      ]);

      if (
        toursResponse.status === 401 ||
        bookingsResponse.status === 401 ||
        inquiriesResponse.status === 401
      ) {
        window.location.reload();
        return;
      }

      if (!toursResponse.ok || !bookingsResponse.ok || !inquiriesResponse.ok) {
        throw new Error("Could not load the dashboard.");
      }

      const toursData = await toursResponse.json();
      const bookingsData = await bookingsResponse.json();
      const inquiriesData = await inquiriesResponse.json();
      setTours(toursData.tours as AdminTour[]);
      setBookings(bookingsData.bookings as AdminBooking[]);
      setInquiries(inquiriesData.inquiries as AdminInquiry[]);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load the dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const kpis = useMemo(() => {
    const pending = bookings.filter((booking) => booking.status === "pending").length;
    const live = bookings.filter((booking) => booking.status !== "cancelled");
    const revenueEgp = live.reduce((sum, booking) => sum + booking.totalEgp, 0);
    const revenueUsd = live.reduce((sum, booking) => sum + booking.totalUsd, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const attention = tours
      .flatMap((tour) =>
        tour.departures
          .filter(
            (departure) =>
              new Date(departure.date) >= today && departure.status !== "available",
          )
          .map((departure) => ({ ...departure, tourTitle: tour.title, tourId: tour.id })),
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const newInquiries = inquiries.filter((inquiry) => inquiry.status === "new").length;

    return { pending, revenueEgp, revenueUsd, attention, newInquiries };
  }, [bookings, tours, inquiries]);

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.location.reload();
  };

  const seedStarterTours = async () => {
    setSeeding(true);
    try {
      const response = await fetch("/api/admin/seed", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not seed the database.");
      setToast(data.message || "Starter tours added.");
      await load(true);
    } catch (seedError) {
      setToast(seedError instanceof Error ? seedError.message : "Could not seed the database.");
    } finally {
      setSeeding(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: typeof Ticket; badge?: number }[] = [
    { id: "bookings", label: "Bookings", icon: Ticket, badge: kpis.pending },
    { id: "inquiries", label: "Custom inquiries", icon: Sparkles, badge: kpis.newInquiries },
    { id: "tours", label: "Tours & departures", icon: Compass },
    { id: "seats", label: "Seat manager", icon: Ship },
  ];

  return (
    <div className="min-h-screen bg-cream pb-24">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-gold/30 glass">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <LogoMark size="md" emblem />
            <div>
              <Wordmark />
              <span className="mt-1 hidden text-[9px] font-bold tracking-[0.3em] text-terracotta uppercase sm:block">
                Manager console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden rounded-full border border-lapis/20 px-4 py-2 text-[10px] font-bold tracking-[0.16em] text-lapis/65 uppercase transition-colors hover:border-gold hover:text-lapis sm:inline-flex"
            >
              View website
            </Link>
            <button
              type="button"
              onClick={() => void load(true)}
              aria-label="Refresh data"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-lapis/20 text-lapis/65 transition-colors hover:border-gold hover:text-lapis"
            >
              {refreshing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <RefreshCw size={14} />
              )}
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-1.5 rounded-full bg-lapis px-4 py-2 text-[10px] font-bold tracking-[0.16em] text-cream uppercase transition-colors hover:bg-terracotta"
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pt-28 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 text-[9.5px] font-bold tracking-[0.32em] text-terracotta uppercase">
              <LayoutDashboard size={12} /> Aswan operations
            </span>
            <h1 className="mt-2 font-display text-[30px] leading-tight font-semibold text-lapis sm:text-[34px]">
              Good day, Horus.
            </h1>
            <p className="mt-1 text-[13px] text-lapis/55">
              Every reservation, seat and journey in one place.
            </p>
          </div>
          <p className="text-[10.5px] tracking-[0.16em] text-lapis/40 uppercase">
            {new Intl.DateTimeFormat("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(new Date())}
          </p>
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-[12.5px] text-terracotta">
            <AlertTriangle size={15} /> {error}
          </div>
        )}

        {loading ? (
          <div className="mt-16 flex flex-col items-center gap-3 text-lapis/50">
            <Loader2 size={22} className="animate-spin text-terracotta" />
            <p className="text-[11px] font-bold tracking-[0.24em] uppercase">Opening the books…</p>
          </div>
        ) : (
          <>
            {tours.length === 0 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-gold/40 bg-sand/45 px-5 py-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.2em] text-terracotta uppercase">
                    Empty database
                  </p>
                  <p className="mt-1 text-[13px] text-lapis/65">
                    No tours found. Seed the starter tours to populate the live database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void seedStarterTours()}
                  disabled={seeding}
                  className="inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-[10.5px] font-bold tracking-[0.16em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
                >
                  {seeding ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Database size={14} />
                  )}
                  Seed Starter Tours
                </button>
              </div>
            )}
            {/* KPI strip */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <article className="relative overflow-hidden rounded-sm border border-gold/40 bg-sand/45 p-5">
                <p className="text-[9px] font-bold tracking-[0.26em] text-lapis/50 uppercase">
                  Total bookings
                </p>
                <p className="mt-2 font-display text-[34px] leading-none font-semibold text-lapis">
                  {bookings.length}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-lapis/55">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {kpis.pending} pending confirmation
                </p>
              </article>

              <article className="relative overflow-hidden rounded-sm border border-gold/40 bg-sand/45 p-5">
                <p className="text-[9px] font-bold tracking-[0.26em] text-lapis/50 uppercase">
                  Revenue (open bookings)
                </p>
                <p className="mt-2 font-display text-[27px] leading-none font-semibold text-terracotta">
                  {amount(kpis.revenueEgp)} <span className="text-[13px]">EGP</span>
                </p>
                <p className="mt-2 text-[12px] font-semibold text-lapis/60">
                  ${amount(kpis.revenueUsd)} USD
                </p>
              </article>

              <article className="relative overflow-hidden rounded-sm border border-gold/40 bg-sand/45 p-5">
                <p className="text-[9px] font-bold tracking-[0.26em] text-lapis/50 uppercase">
                  Active tours
                </p>
                <p className="mt-2 font-display text-[34px] leading-none font-semibold text-lapis">
                  {tours.length}
                </p>
                <p className="mt-2 text-[11px] text-lapis/55">
                  {tours.reduce((sum, tour) => sum + tour.departures.length, 0)} departure dates
                </p>
              </article>

              <article
                className={`relative overflow-hidden rounded-sm border p-5 ${
                  kpis.attention.length > 0
                    ? "border-terracotta/45 bg-terracotta/10"
                    : "border-gold/40 bg-sand/45"
                }`}
              >
                <p className="text-[9px] font-bold tracking-[0.26em] text-lapis/50 uppercase">
                  Dates needing attention
                </p>
                <p className="mt-2 font-display text-[34px] leading-none font-semibold text-lapis">
                  {kpis.attention.length}
                </p>
                <div className="mt-2 space-y-1">
                  {kpis.attention.slice(0, 2).map((item) => (
                    <p key={item.id} className="truncate text-[10.5px] text-lapis/60">
                      {shortDate(item.date)} · {item.tourTitle}
                      <span className="ml-1 font-bold text-terracotta uppercase">
                        {departureStatusMeta[item.status]?.label ?? item.status}
                      </span>
                    </p>
                  ))}
                  {kpis.attention.length === 0 && (
                    <p className="text-[11px] text-lapis/55">All upcoming dates are healthy.</p>
                  )}
                </div>
              </article>
            </div>

            {/* Tabs */}
            <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-lapis/15 pb-px">
              {tabs.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-pressed={active}
                    className={`relative flex items-center gap-2 rounded-t-sm px-4 py-3 text-[10.5px] font-bold tracking-[0.16em] uppercase transition-colors ${
                      active
                        ? "text-terracotta"
                        : "text-lapis/50 hover:text-lapis"
                    }`}
                  >
                    <Icon size={14} />
                    {item.label}
                    {!!item.badge && (
                      <span className="rounded-full bg-gold px-1.5 py-0.5 text-[9px] text-lapis">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <motion.span
                        layoutId="admin-tab"
                        className="absolute inset-x-2 -bottom-px h-0.5 bg-terracotta"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  {tab === "bookings" && (
                    <BookingsManager
                      bookings={bookings}
                      onChanged={(message) => {
                        setToast(message);
                        void load(true);
                      }}
                      onToast={setToast}
                    />
                  )}
                  {tab === "inquiries" && (
                    <InquiriesManager
                      inquiries={inquiries}
                      onChanged={(message) => {
                        setToast(message);
                        void load(true);
                      }}
                      onToast={setToast}
                    />
                  )}
                  {tab === "tours" && (
                    <ToursManager
                      tours={tours}
                      onChanged={(message) => {
                        setToast(message);
                        void load(true);
                      }}
                      onToast={setToast}
                    />
                  )}
                  {tab === "seats" && (
                    <DeparturesManager
                      tours={tours}
                      onChanged={(message) => {
                        setToast(message);
                        void load(true);
                      }}
                      onToast={setToast}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="mx-auto mb-4 w-fit max-w-[92vw] rounded-full bg-lapis px-5 py-2.5 text-[12px] text-cream shadow-lg"
              role="status"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
