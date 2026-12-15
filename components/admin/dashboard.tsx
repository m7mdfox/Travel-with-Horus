"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Database,
  Loader2,
  LogOut,
  RefreshCw,
  Sparkles,
  Ticket,
} from "lucide-react";
import { LogoMark, Wordmark } from "@/components/logo";
import { BookingsManager } from "@/components/admin/bookings-manager";
import { ToursManager } from "@/components/admin/tours-manager";
import { InquiriesManager } from "@/components/admin/inquiries-manager";
import {
  type AdminBooking,
  type AdminInquiry,
  type AdminTour,
} from "@/components/admin/types";

type Tab = "bookings" | "inquiries" | "tours";

export function AdminDashboard({ housePhotos }: { housePhotos: string[] }) {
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

  const pending = bookings.filter((booking) => booking.status === "pending").length;
  const newRequests = inquiries.filter((inquiry) => inquiry.status === "new").length;

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.location.reload();
  };

  const seedStarterTours = async () => {
    if (!window.confirm("Archive the old demo tours and load four signature journeys? Existing bookings and custom tours are preserved.")) return;
    setSeeding(true);
    try {
      const response = await fetch("/api/admin/seed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reset: true }) });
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

  const tabs = [
    { id: "bookings", label: "Bookings", summary: "Pending Bookings", icon: Ticket, count: pending },
    { id: "inquiries", label: "Custom Trips", summary: "New Custom Requests", icon: Sparkles, count: newRequests },
    { id: "tours", label: "Our Tours", summary: "Live Tours", icon: Compass, count: tours.length },
  ] as const;

  function openSection(section: Tab) {
    setTab(section);
    document.getElementById("admin-sections")?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="min-h-screen bg-cream pb-24">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-gold/30 bg-cream">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <LogoMark size="sm" emblem />
            <span className="font-display text-xs leading-tight font-semibold text-lapis sm:hidden">Travel with Horus</span>
            <div className="hidden sm:block">
              <Wordmark />
              <span className="mt-1 hidden text-[9px] font-bold tracking-[0.3em] text-terracotta uppercase sm:block">
                Manager console
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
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
              className="flex size-11 items-center justify-center rounded-full border border-lapis/20 text-lapis/65 transition-colors hover:border-gold hover:text-lapis"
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
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-lapis px-3 text-xs font-bold text-cream transition-colors hover:bg-terracotta sm:px-4"
            >
              <LogOut size={13} /> Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-22 sm:px-8 sm:pt-28">
        <h1 className="font-display text-3xl font-semibold text-lapis">Welcome, Horus team</h1>
        <p className="mt-2 text-sm text-lapis/80">Manage your guests, custom trips, and tours.</p>
        {error && <p role="alert" className="mt-4 rounded-lg border border-terracotta/50 p-3 text-terracotta">{error}</p>}
        {loading ? <p role="status" className="mt-6 text-sm">Loading your dashboard…</p> : (
          <>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
              {tabs.map(({ id, summary, count, icon: Icon }) => (
                <button key={id} type="button" onClick={() => openSection(id)}
                  className="flex min-h-28 min-w-0 flex-col items-start gap-2 rounded-xl border border-gold/45 bg-sand/35 p-2.5 text-left text-lapis hover:bg-sand sm:p-5">
                  <span className="flex items-center gap-2"><Icon size={16} aria-hidden="true" /><strong className="font-display text-2xl">{count}</strong></span>
                  <span className="text-[12px] leading-tight font-semibold sm:text-sm">{summary}</span>
                </button>
              ))}
            </div>
            <nav id="admin-sections" aria-label="Admin sections" className="no-scrollbar mt-7 flex scroll-mt-24 gap-2 overflow-x-auto p-1">
              {tabs.map(({ id, label }) => (
                <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
                  className={`min-h-12 shrink-0 rounded-full border px-3 text-sm font-semibold sm:px-5 ${tab === id ? "border-lapis bg-lapis text-cream" : "border-gold/55 bg-cream text-lapis hover:bg-sand"}`}>
                  {label}
                </button>
              ))}
            </nav>
            <div className="mt-5">
              {tab === "bookings" && <BookingsManager bookings={bookings} onChanged={(message) => { setToast(message); void load(true); }} onToast={setToast} />}
              {tab === "inquiries" && <InquiriesManager inquiries={inquiries} onChanged={(message) => { setToast(message); void load(true); }} onToast={setToast} />}
              {tab === "tours" && <ToursManager tours={tours} housePhotos={housePhotos} onSaved={(message) => { setToast(`Saved! ${message}`); void load(true); }} onChanged={(message) => { setToast(message); void load(true); }} onToast={setToast} />}
            </div>
            <details className="mt-16 border-t border-gold/35 pt-3 text-sm text-lapis">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">Advanced Setup</summary>
              <p className="mb-3">Load the four starter journeys and archive the old sample tours. Existing bookings and nonzero prices are preserved.</p>
              <button type="button" disabled={seeding} onClick={() => void seedStarterTours()}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-terracotta/55 px-3 font-semibold text-terracotta disabled:opacity-50">
                <Database size={15} /> {seeding ? "Loading journeys…" : "Reset & Load 4 Signature Journeys"}
              </button>
            </details>
          </>
        )}
      </main>
      {toast && <p role="status" className={`pointer-events-none fixed inset-x-4 top-18 z-[70] mx-auto max-w-lg rounded-lg border p-3 text-sm font-semibold shadow-lg sm:top-22 ${toast.startsWith("Saved!") ? "border-green-700 bg-green-100 text-green-900" : "border-gold bg-cream text-lapis"}`}>{toast}</p>}
    </div>
  );
}
