"use client";

import { useMemo, useState } from "react";
import {
  CalendarPlus,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Ship,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  departureStatusMeta,
  shortDate,
  type AdminTour,
} from "@/components/admin/types";

type Row = {
  id: string;
  date: string;
  seats: number;
  status: string;
  tourId: string;
  tourTitle: string;
  category: string;
  maxGroup: number;
};

export function DeparturesManager({
  tours,
  onChanged,
  onToast,
}: {
  tours: AdminTour[];
  onChanged: (message: string) => void;
  onToast: (message: string) => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newTourId, setNewTourId] = useState(tours[0]?.id ?? "");
  const [newDate, setNewDate] = useState("");
  const [newSeats, setNewSeats] = useState(8);
  const [creating, setCreating] = useState(false);
  const [showPast, setShowPast] = useState(false);

  const rows = useMemo<Row[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return tours
      .flatMap((tour) =>
        tour.departures.map((departure) => ({
          id: departure.id,
          date: departure.date,
          seats: departure.seats,
          status: departure.status,
          tourId: tour.id,
          tourTitle: tour.title,
          category: tour.category,
          maxGroup: tour.maxGroup,
        })),
      )
      .filter((row) => (showPast ? true : new Date(row.date) >= today))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [tours, showPast]);

  const updateSeats = async (row: Row, delta: number) => {
    const seats = Math.max(0, Math.min(500, row.seats + delta));
    if (seats === row.seats) return;

    setBusyId(row.id);
    try {
      const response = await fetch(`/api/admin/departures/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seats }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast(typeof data?.error === "string" ? data.error : "Could not update the seats.");
        return;
      }
      onChanged(`${shortDate(row.date)} · ${seats} seats open.`);
    } catch {
      onToast("Network problem. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const addDeparture = async () => {
    if (!newTourId) {
      onToast("Choose a tour first.");
      return;
    }
    if (!newDate) {
      onToast("Choose a date.");
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/admin/departures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tourId: newTourId, date: newDate, seats: newSeats }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast(typeof data?.error === "string" ? data.error : "Could not add the date.");
        return;
      }
      onChanged(`New departure on ${shortDate(newDate)}.`);
      setNewDate("");
    } catch {
      onToast("Network problem. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-sm border border-lapis/15 bg-sand/30 p-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-semibold text-lapis">
            <Ship size={16} className="text-gold" /> Fast seat manager
          </h2>
          <p className="mt-0.5 text-[11.5px] text-lapis/50">
            Add or return seats in seconds. Status changes automatically.
          </p>
        </div>
        <label className="flex items-center gap-2 text-[10px] font-bold tracking-[0.14em] text-lapis/55 uppercase">
          <input
            type="checkbox"
            checked={showPast}
            onChange={(event) => setShowPast(event.target.checked)}
            className="h-3.5 w-3.5 accent-[#C85A32]"
          />
          Show past dates
        </label>
      </div>

      <div className="mt-3 overflow-x-auto rounded-sm border border-lapis/15">
        <table className="w-full min-w-[640px] text-left text-[12.5px]">
          <thead className="bg-lapis text-cream">
            <tr>
              {["Date", "Journey", "Seats", "Status", ""].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-2.5 text-[9px] font-bold tracking-[0.2em] uppercase"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className={`border-t border-lapis/10 ${
                  new Date(row.date) >= new Date(today) ? "bg-cream" : "bg-sand/25"
                }`}
              >
                <td className="px-4 py-2.5 font-semibold text-lapis">{shortDate(row.date)}</td>
                <td className="px-4 py-2.5">
                  <span className="block max-w-[240px] truncate text-lapis">{row.tourTitle}</span>
                  <span className="text-[9.5px] tracking-[0.12em] text-lapis/40 uppercase">
                    {CATEGORY_LABELS[row.category] ?? row.category}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Return one seat on ${shortDate(row.date)}`}
                      disabled={busyId === row.id}
                      onClick={() => void updateSeats(row, 1)}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-lapis/25 text-lapis transition-colors hover:border-lapis hover:bg-lapis hover:text-cream disabled:opacity-40"
                    >
                      <Plus size={11} />
                    </button>
                    <span className="w-8 text-center font-display text-[14px] font-semibold text-lapis">
                      {row.seats}
                    </span>
                    <button
                      type="button"
                      aria-label={`Take one seat on ${shortDate(row.date)}`}
                      disabled={busyId === row.id || row.seats === 0}
                      onClick={() => void updateSeats(row, -1)}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-lapis/25 text-lapis transition-colors hover:border-terracotta hover:text-terracotta disabled:opacity-40"
                    >
                      <Minus size={11} />
                    </button>
                    {busyId === row.id && (
                      <Loader2 size={12} className="animate-spin text-terracotta" />
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[8px] font-bold tracking-[0.1em] uppercase ${
                      departureStatusMeta[row.status]?.className ?? ""
                    }`}
                  >
                    {departureStatusMeta[row.status]?.label ?? row.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    disabled={busyId === row.id || row.seats >= row.maxGroup}
                    onClick={() => void updateSeats(row, Math.max(1, row.maxGroup - row.seats))}
                    className="flex items-center gap-1 text-[8.5px] font-bold tracking-[0.12em] text-lapis/45 uppercase hover:text-terracotta disabled:opacity-30"
                    title="Fill to the group limit"
                  >
                    <RotateCcw size={10} /> Fill to {row.maxGroup}
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr className="border-t border-lapis/10 bg-cream">
                <td colSpan={5} className="px-4 py-8 text-center text-lapis/50">
                  No upcoming departures. Add one below.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-sm border border-gold/40 bg-sand/30 p-4">
        <h3 className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.2em] text-lapis/60 uppercase">
          <CalendarPlus size={12} className="text-gold" /> Add a departure date
        </h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_5.5rem_auto]">
          <select
            value={newTourId}
            onChange={(event) => setNewTourId(event.target.value)}
            aria-label="Tour"
            className="rounded-sm border border-lapis/15 bg-cream px-3 py-2 text-[12px] text-lapis outline-none focus:border-gold"
          >
            {tours.map((tour) => (
              <option key={tour.id} value={tour.id}>
                {tour.title}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={newDate}
            onChange={(event) => setNewDate(event.target.value)}
            aria-label="New departure date"
            className="rounded-sm border border-lapis/15 bg-cream px-3 py-2 text-[12px] text-lapis outline-none focus:border-gold"
          />
          <input
            type="number"
            min={0}
            max={500}
            value={newSeats}
            onChange={(event) => setNewSeats(Number(event.target.value))}
            aria-label="Seats"
            className="rounded-sm border border-lapis/15 bg-cream px-3 py-2 text-[12px] text-lapis outline-none focus:border-gold"
          />
          <button
            type="button"
            onClick={() => void addDeparture()}
            disabled={creating}
            className="flex items-center justify-center gap-1.5 rounded-sm bg-terracotta px-4 py-2 text-[9.5px] font-bold tracking-[0.16em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
          >
            {creating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />} Add
          </button>
        </div>
      </div>
    </div>
  );
}
