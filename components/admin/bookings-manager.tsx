"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCheck,
  ChevronDown,
  Loader2,
  MessageCircle,
  Search,
  StickyNote,
  Ticket,
  Users,
  X,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/components/whatsapp-button";
import {
  BOOKING_STATUSES,
  bookingStatusMeta,
  shortDate,
  type AdminBooking,
} from "@/components/admin/types";

const filters = ["all", ...BOOKING_STATUSES] as const;

export function BookingsManager({
  bookings,
  onChanged,
  onToast,
}: {
  bookings: AdminBooking[];
  onChanged: (message: string) => void;
  onToast: (message: string) => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: bookings.length };
    for (const booking of bookings) {
      map[booking.status] = (map[booking.status] ?? 0) + 1;
    }
    return map;
  }, [bookings]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (filter !== "all" && booking.status !== filter) return false;
      if (!needle) return true;
      return [booking.reference, booking.fullName, booking.email, booking.phone]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [bookings, filter, query]);

  const patchBooking = async (
    booking: AdminBooking,
    payload: { status?: string; managerNotes?: string },
  ) => {
    setSavingId(booking.id);
    try {
      const response = await fetch(`/api/admin/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast(typeof data?.error === "string" ? data.error : "Could not update the booking.");
        return;
      }
      const seatNote: string | null = data?.seatNote ?? null;
      const statusLabel = payload.status
        ? bookingStatusMeta[payload.status]?.label ?? payload.status
        : "Booking";
      onChanged(seatNote ? `${statusLabel}. ${seatNote}` : `${statusLabel} saved.`);
    } catch {
      onToast("Network problem. Please try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-sm border border-lapis/15 bg-sand/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`rounded-full border px-3 py-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase transition-colors ${
                filter === item
                  ? "border-terracotta bg-terracotta text-cream"
                  : "border-lapis/15 bg-cream text-lapis/55 hover:border-gold hover:text-lapis"
              }`}
            >
              {item === "all" ? "All" : bookingStatusMeta[item]?.label ?? item}
              <span className="ml-1.5 opacity-60">{counts[item] ?? 0}</span>
            </button>
          ))}
        </div>

        <label className="relative block sm:w-72">
          <Search
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lapis/35"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Reference, name, email or phone"
            aria-label="Search bookings"
            className="w-full rounded-full border border-lapis/15 bg-cream py-2 pr-3 pl-9 text-[12px] text-lapis outline-none placeholder:text-lapis/35 focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-sm border border-dashed border-lapis/20 px-6 py-14 text-center">
          <Ticket size={22} className="text-gold" />
          <p className="font-display text-[17px] text-lapis">No bookings in this view.</p>
          <p className="text-[12px] text-lapis/50">Try another status or clear the search.</p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {visible.map((booking) => {
            const meta = bookingStatusMeta[booking.status] ?? {
              label: booking.status,
              className: "border-lapis/20 bg-lapis/10 text-lapis/60",
            };
            const expanded = openId === booking.id;
            const noteValue = noteDrafts[booking.id] ?? booking.managerNotes ?? "";
            const whatsapp = `https://wa.me/${booking.phone.replace(/[^\d]/g, "") || WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hello ${booking.fullName}, this is Travel with Horus. Your booking ${booking.reference} for "${booking.tour.title}"${
                booking.departure ? ` on ${shortDate(booking.departure.date)}` : ""
              } is ${booking.status}. We look forward to welcoming you in Aswan.`,
            )}`;

            return (
              <li
                key={booking.id}
                className="overflow-hidden rounded-sm border border-lapis/15 bg-cream"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : booking.id)}
                  aria-expanded={expanded}
                  className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-sand/40"
                >
                  <span className="font-display text-[13px] font-semibold tracking-[0.05em] text-terracotta">
                    {booking.reference}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[8.5px] font-bold tracking-[0.12em] uppercase ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                  <span className="text-[13px] text-lapis">{booking.fullName}</span>
                  <span className="hidden truncate text-[11.5px] text-lapis/50 sm:inline">
                    {booking.tour.title}
                  </span>
                  <span className="ml-auto flex items-center gap-3 text-[10.5px] text-lapis/45">
                    <span className="hidden sm:inline">
                      {booking.departure ? shortDate(booking.departure.date) : "No date"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={11} /> {booking.travelers}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-5 border-t border-gold/30 bg-sand/20 px-4 py-4 sm:grid-cols-2">
                        <div className="space-y-2 text-[12px]">
                          <h3 className="text-[9px] font-bold tracking-[0.24em] text-lapis/45 uppercase">
                            Guest
                          </h3>
                          <p className="font-semibold text-lapis">{booking.fullName}</p>
                          <a
                            href={`mailto:${booking.email}`}
                            className="block text-lapis/65 hover:text-terracotta"
                          >
                            {booking.email}
                          </a>
                          <a
                            href={`tel:${booking.phone}`}
                            className="block text-lapis/65 hover:text-terracotta"
                          >
                            {booking.phone}
                          </a>
                          <p className="text-[11px] text-lapis/40">
                            Reserved {shortDate(booking.createdAt)}
                          </p>
                          {booking.notes && (
                            <p className="rounded-sm border border-gold/40 bg-cream px-3 py-2 text-[11.5px] leading-relaxed text-lapis/70">
                              <span className="font-bold tracking-[0.1em] uppercase">Guest note:</span>{" "}
                              {booking.notes}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2 text-[12px]">
                          <h3 className="text-[9px] font-bold tracking-[0.24em] text-lapis/45 uppercase">
                            Journey
                          </h3>
                          <p className="font-semibold text-lapis">{booking.tour.title}</p>
                          <p className="text-lapis/60">
                            Departure: {booking.departure ? shortDate(booking.departure.date) : "To confirm"}
                          </p>
                          <p className="text-lapis/60">
                            Travellers: {booking.travelers}
                            {booking.departure ? ` · ${booking.departure.seats} seats left` : ""}
                          </p>
                          {booking.addOns.length > 0 && (
                            <p className="text-lapis/60">
                              Extras: {booking.addOns.map((addOn) => addOn.name).join(", ")}
                            </p>
                          )}
                          <div className="flex items-baseline gap-2 border-t border-gold/40 pt-2">
                            <span className="text-[10px] font-bold tracking-[0.16em] text-lapis/45 uppercase">
                              Total
                            </span>
                            <span className="font-display text-[17px] font-semibold text-terracotta">
                              {new Intl.NumberFormat("en-US").format(booking.totalEgp)} EGP
                            </span>
                            <span className="text-[11.5px] text-lapis/50">
                              / ${new Intl.NumberFormat("en-US").format(booking.totalUsd)}
                            </span>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {booking.status !== "confirmed" && (
                              <button
                                type="button"
                                disabled={savingId === booking.id}
                                onClick={() => void patchBooking(booking, { status: "confirmed" })}
                                className="flex items-center gap-1.5 rounded-sm bg-lapis px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-[#173f66] disabled:opacity-60"
                              >
                                <Check size={12} /> Confirm
                              </button>
                            )}
                            {booking.status !== "completed" && (
                              <button
                                type="button"
                                disabled={savingId === booking.id}
                                onClick={() => void patchBooking(booking, { status: "completed" })}
                                className="flex items-center gap-1.5 rounded-sm bg-[#2f7d62] px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-[#26634e] disabled:opacity-60"
                              >
                                <CheckCheck size={12} /> Complete
                              </button>
                            )}
                            {booking.status !== "cancelled" && (
                              <button
                                type="button"
                                disabled={savingId === booking.id}
                                onClick={() => void patchBooking(booking, { status: "cancelled" })}
                                className="flex items-center gap-1.5 rounded-sm border border-terracotta/50 px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-terracotta uppercase transition-colors hover:bg-terracotta hover:text-cream disabled:opacity-60"
                              >
                                <X size={12} /> Cancel
                              </button>
                            )}
                            {booking.status === "cancelled" && (
                              <button
                                type="button"
                                disabled={savingId === booking.id}
                                onClick={() => void patchBooking(booking, { status: "pending" })}
                                className="rounded-sm border border-lapis/25 px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-lapis uppercase transition-colors hover:border-gold disabled:opacity-60"
                              >
                                Reinstate
                              </button>
                            )}
                            <a
                              href={whatsapp}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 rounded-sm bg-[#25D366] px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90"
                            >
                              <MessageCircle size={12} /> WhatsApp guest
                            </a>
                            {savingId === booking.id && (
                              <Loader2 size={14} className="animate-spin text-terracotta" />
                            )}
                          </div>

                          <div className="mt-3 flex items-start gap-2">
                            <StickyNote size={13} className="mt-2.5 shrink-0 text-gold" />
                            <textarea
                              value={noteValue}
                              onChange={(event) =>
                                setNoteDrafts({ ...noteDrafts, [booking.id]: event.target.value })
                              }
                              rows={2}
                              placeholder="Internal manager note (hotel pickup, special requests…)"
                              aria-label="Manager notes"
                              className="w-full resize-none rounded-sm border border-lapis/15 bg-cream px-3 py-2 text-[11.5px] text-lapis outline-none placeholder:text-lapis/35 focus:border-gold focus:ring-2 focus:ring-gold/20"
                            />
                            <button
                              type="button"
                              disabled={savingId === booking.id || noteValue === booking.managerNotes}
                              onClick={() =>
                                void patchBooking(booking, { managerNotes: noteValue })
                              }
                              className="mt-1 shrink-0 rounded-sm border border-lapis/25 px-3 py-2 text-[9px] font-bold tracking-[0.14em] text-lapis uppercase transition-colors hover:border-terracotta hover:text-terracotta disabled:opacity-40"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
