"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarDays,
  Compass,
  Edit3,
  Loader2,
  Plus,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { NubianTrim } from "@/components/nubian-trim";
import { TourEditor } from "@/components/admin/tour-editor";
import {
  CATEGORY_LABELS,
  departureStatusMeta,
  shortDate,
  type AdminTour,
} from "@/components/admin/types";

export function ToursManager({
  tours,
  housePhotos,
  onSaved,
  onChanged,
  onToast,
}: {
  tours: AdminTour[];
  housePhotos: string[];
  onSaved: (message: string) => void;
  onChanged: (message: string) => void;
  onToast: (message: string) => void;
}) {
  const [editorTour, setEditorTour] = useState<AdminTour | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminTour | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () => {
    setEditorTour(null);
    setEditorOpen(true);
  };

  const openEdit = (tour: AdminTour) => {
    setEditorTour(tour);
    setEditorOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/tours/${deleting.id}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast(typeof data?.error === "string" ? data.error : "Could not delete the tour.");
        return;
      }
      onChanged(`"${deleting.title}" deleted.`);
      setDeleting(null);
    } catch {
      onToast("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-lapis/55">
          {tours.length} journeys in the catalogue. Open a card to edit every detail.
        </p>
        <button
          type="button"
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-sm bg-terracotta px-4 py-2.5 text-[10px] font-bold tracking-[0.18em] text-cream uppercase transition-colors hover:bg-lapis"
        >
          <Plus size={14} /> New journey
        </button>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {tours.map((tour) => {
          const next = [...tour.departures].sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
          )[0];
          return (
            <article
              key={tour.id}
              className="group flex min-w-0 flex-col gap-3 rounded-xl border border-lapis/15 bg-cream p-3 transition-colors hover:border-gold/60 sm:flex-row sm:gap-4"
            >
              <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:aspect-auto sm:h-32 sm:w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tour.heroImage}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {tour.featured && (
                  <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[8px] font-bold text-lapis uppercase">
                    <Star size={8} /> Featured
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-lapis/20 px-2 py-0.5 text-[8.5px] font-bold tracking-[0.14em] text-lapis/60 uppercase">
                    {CATEGORY_LABELS[tour.category] ?? tour.category}
                  </span>
                  <span className="text-[10px] text-lapis/45">{tour.durationDays} days</span>
                  <span className="flex items-center gap-1 text-[10px] text-lapis/45">
                    <Users size={10} /> max {tour.maxGroup}
                  </span>
                </div>

                <h3 className="mt-1.5 font-display text-base leading-tight font-semibold wrap-anywhere text-lapis">
                  {tour.title}
                </h3>

                <p className="mt-1 text-[12px] font-semibold text-terracotta">
                  {new Intl.NumberFormat("en-US").format(tour.priceEgp)} EGP · $
                  {new Intl.NumberFormat("en-US").format(tour.priceUsd)} USD
                </p>

                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-lapis/50">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={10} /> {tour.departures.length} {tour.departures.length === 1 ? "departure" : "departures"}
                  </span>
                  <span>·</span>
                  <span>{tour.activeBookings} active bookings</span>
                  {next && (
                    <>
                      <span>·</span>
                      <span>next {shortDate(next.date)}</span>
                    </>
                  )}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openEdit(tour)}
                    className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-sm border border-lapis/25 px-3 text-xs font-bold text-lapis transition-colors hover:border-lapis hover:bg-lapis hover:text-cream sm:flex-none"
                  >
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(tour)}
                    className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-sm border border-terracotta/40 px-3 text-xs font-bold text-terracotta transition-colors hover:bg-terracotta hover:text-cream sm:flex-none"
                  >
                    <Trash2 size={11} /> Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {tours.length === 0 && (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-sm border border-dashed border-lapis/20 px-6 py-16 text-center">
          <Compass size={24} className="text-gold" />
          <p className="font-display text-[18px] text-lapis">The catalogue is empty.</p>
          <p className="text-[12px] text-lapis/50">Add your first journey to open bookings.</p>
        </div>
      )}

      <TourEditor
        housePhotos={housePhotos}
        categories={tours.map((tour) => tour.category)}
        open={editorOpen}
        tour={editorTour}
        onClose={() => setEditorOpen(false)}
        onSaved={(message) => {
          setEditorOpen(false);
          onSaved(message);
        }}
        onToast={onToast}
      />

      <AnimatePresence>
        {deleting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-lapis/60 p-5 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm delete"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              className="w-full max-w-md overflow-hidden rounded-sm border border-gold/40 bg-cream"
            >
              <NubianTrim className="px-6 pt-4 text-terracotta" />
              <div className="p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-terracotta/10 text-terracotta">
                  <AlertTriangle size={18} />
                </span>
                <h2 className="mt-3 font-display text-[20px] font-semibold text-lapis">
                  Delete this journey?
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-lapis/60">
                  <span className="font-semibold text-lapis">{deleting.title}</span> and its dates
                  will be removed. Journeys with active bookings are protected.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleting(null)}
                    className="rounded-sm border border-lapis/25 px-4 py-2 text-[9.5px] font-bold tracking-[0.16em] text-lapis uppercase hover:border-lapis"
                  >
                    Keep it
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void confirmDelete()}
                    className="flex items-center gap-1.5 rounded-sm bg-terracotta px-4 py-2 text-[9.5px] font-bold tracking-[0.16em] text-cream uppercase hover:bg-lapis disabled:opacity-60"
                  >
                    {busy ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                    Delete tour
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="sr-only">{departureStatusMeta.available.label}</p>
    </div>
  );
}
