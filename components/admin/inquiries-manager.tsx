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
  Send,
  Sparkles,
  StickyNote,
  Users,
  X,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/components/whatsapp-button";
import { shortDate, type AdminInquiry } from "@/components/admin/types";
import {
  ACCOMMODATION_META,
  INTEREST_META,
  INQUIRY_STATUSES,
  INQUIRY_STATUS_META,
  type AccommodationTier,
  type Interest,
} from "@/lib/inquiry";

const filters = ["all", ...INQUIRY_STATUSES] as const;

export function InquiriesManager({
  inquiries,
  onChanged,
  onToast,
}: {
  inquiries: AdminInquiry[];
  onChanged: (message: string) => void;
  onToast: (message: string) => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: inquiries.length };
    for (const inquiry of inquiries) {
      map[inquiry.status] = (map[inquiry.status] ?? 0) + 1;
    }
    return map;
  }, [inquiries]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      if (filter !== "all" && inquiry.status !== filter) return false;
      if (!needle) return true;
      return [
        inquiry.reference,
        inquiry.fullName,
        inquiry.email,
        inquiry.phone,
        inquiry.preferredDates,
        inquiry.interests.join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [inquiries, filter, query]);

  const patchInquiry = async (
    inquiry: AdminInquiry,
    payload: { status?: string; managerNotes?: string },
  ) => {
    setSavingId(inquiry.id);
    try {
      const response = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inquiry.id, ...payload }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast(typeof data?.error === "string" ? data.error : "Could not update the inquiry.");
        return;
      }
      const label = payload.status
        ? INQUIRY_STATUS_META[payload.status]?.label ?? payload.status
        : "Note";
      onChanged(`${label} saved for ${inquiry.reference}.`);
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
              {item === "all" ? "All" : INQUIRY_STATUS_META[item]?.label ?? item}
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
            placeholder="Reference, name, month or region"
            aria-label="Search custom inquiries"
            className="w-full rounded-full border border-lapis/15 bg-cream py-2 pr-3 pl-9 text-[12px] text-lapis outline-none placeholder:text-lapis/35 focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-sm border border-dashed border-lapis/20 px-6 py-14 text-center">
          <Sparkles size={22} className="text-gold" />
          <p className="font-display text-[17px] text-lapis">No custom inquiries here.</p>
          <p className="text-[12px] text-lapis/50">
            New tailor-made requests from /tailor-made appear in this list.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {visible.map((inquiry) => {
            const meta = INQUIRY_STATUS_META[inquiry.status] ?? {
              label: inquiry.status,
              className: "border-lapis/20 bg-lapis/10 text-lapis/60",
            };
            const expanded = openId === inquiry.id;
            const noteValue = noteDrafts[inquiry.id] ?? inquiry.managerNotes ?? "";
            const interestLabels = inquiry.interests
              .map((value) => INTEREST_META[value as Interest]?.label ?? value)
              .join(", ");
            const tierLabel =
              ACCOMMODATION_META[inquiry.accommodationTier as AccommodationTier]?.label ??
              inquiry.accommodationTier;
            const whatsapp = `https://wa.me/${inquiry.phone.replace(/[^\d]/g, "") || WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hello ${inquiry.fullName}, this is Horus from Travel with Horus. ` +
                `Thank you for your tailor-made inquiry ${inquiry.reference}: ` +
                `${inquiry.durationDays} days in ${inquiry.preferredDates}, ` +
                `${inquiry.travelers} traveller${inquiry.travelers === 1 ? "" : "s"}, ` +
                `interests ${interestLabels}. ` +
                `I have a private itinerary and a dahabiya option for you. May I send the details?`,
            )}`;

            return (
              <li
                key={inquiry.id}
                className="overflow-hidden rounded-sm border border-lapis/15 bg-cream"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : inquiry.id)}
                  aria-expanded={expanded}
                  className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-sand/40"
                >
                  <span className="font-display text-[13px] font-semibold tracking-[0.05em] text-terracotta">
                    {inquiry.reference}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[8.5px] font-bold tracking-[0.12em] uppercase ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                  <span className="text-[13px] text-lapis">{inquiry.fullName}</span>
                  <span className="hidden truncate text-[11.5px] text-lapis/50 sm:inline">
                    {inquiry.durationDays} days · {inquiry.preferredDates}
                  </span>
                  <span className="ml-auto flex items-center gap-3 text-[10.5px] text-lapis/45">
                    <span className="hidden sm:inline">
                      {inquiry.interests.length} interest
                      {inquiry.interests.length === 1 ? "" : "s"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={11} /> {inquiry.travelers}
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
                          <p className="font-semibold text-lapis">{inquiry.fullName}</p>
                          <a
                            href={`mailto:${inquiry.email}`}
                            className="block text-lapis/65 hover:text-terracotta"
                          >
                            {inquiry.email}
                          </a>
                          <a
                            href={`tel:${inquiry.phone}`}
                            className="block text-lapis/65 hover:text-terracotta"
                          >
                            {inquiry.phone}
                          </a>
                          <p className="text-[11px] text-lapis/40">
                            Sent {shortDate(inquiry.createdAt)}
                          </p>
                          {inquiry.notes && (
                            <p className="rounded-sm border border-gold/40 bg-cream px-3 py-2 text-[11.5px] leading-relaxed text-lapis/70">
                              <span className="font-bold tracking-[0.1em] uppercase">
                                Guest note:
                              </span>{" "}
                              {inquiry.notes}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5 text-[12px]">
                          <h3 className="text-[9px] font-bold tracking-[0.24em] text-lapis/45 uppercase">
                            The wish
                          </h3>
                          <p className="font-semibold text-lapis">
                            {inquiry.durationDays} days · {inquiry.preferredDates}
                          </p>
                          <p className="text-lapis/60">Travellers: {inquiry.travelers}</p>
                          <p className="text-lapis/60">
                            Regions: {interestLabels || "Not chosen"}
                          </p>
                          <p className="text-lapis/60">Stay: {tierLabel}</p>
                        </div>

                        <div className="sm:col-span-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {inquiry.status !== "contacted" && (
                              <button
                                type="button"
                                disabled={savingId === inquiry.id}
                                onClick={() => void patchInquiry(inquiry, { status: "contacted" })}
                                className="flex items-center gap-1.5 rounded-sm bg-lapis px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-[#173f66] disabled:opacity-60"
                              >
                                <Check size={12} /> Contacted
                              </button>
                            )}
                            {inquiry.status !== "quoted" && (
                              <button
                                type="button"
                                disabled={savingId === inquiry.id}
                                onClick={() => void patchInquiry(inquiry, { status: "quoted" })}
                                className="flex items-center gap-1.5 rounded-sm bg-[#8a6fb0] px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-[#77599e] disabled:opacity-60"
                              >
                                <Send size={12} /> Proposal sent
                              </button>
                            )}
                            {inquiry.status !== "confirmed" && (
                              <button
                                type="button"
                                disabled={savingId === inquiry.id}
                                onClick={() => void patchInquiry(inquiry, { status: "confirmed" })}
                                className="flex items-center gap-1.5 rounded-sm bg-[#2f7d62] px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-[#26634e] disabled:opacity-60"
                              >
                                <CheckCheck size={12} /> Booked
                              </button>
                            )}
                            {inquiry.status !== "closed" && (
                              <button
                                type="button"
                                disabled={savingId === inquiry.id}
                                onClick={() => void patchInquiry(inquiry, { status: "closed" })}
                                className="flex items-center gap-1.5 rounded-sm border border-terracotta/50 px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-terracotta uppercase transition-colors hover:bg-terracotta hover:text-cream disabled:opacity-60"
                              >
                                <X size={12} /> Close
                              </button>
                            )}
                            <a
                              href={whatsapp}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 rounded-sm bg-[#25D366] px-3.5 py-2 text-[9.5px] font-bold tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90"
                            >
                              <MessageCircle size={12} /> WhatsApp lead
                            </a>
                            {savingId === inquiry.id && (
                              <Loader2 size={14} className="animate-spin text-terracotta" />
                            )}
                          </div>

                          <div className="mt-3 flex items-start gap-2">
                            <StickyNote size={13} className="mt-2.5 shrink-0 text-gold" />
                            <textarea
                              value={noteValue}
                              onChange={(event) =>
                                setNoteDrafts({ ...noteDrafts, [inquiry.id]: event.target.value })
                              }
                              rows={2}
                              placeholder="Internal note (quoted price, boat held, dates agreed…)"
                              aria-label="Manager notes"
                              className="w-full resize-none rounded-sm border border-lapis/15 bg-cream px-3 py-2 text-[11.5px] text-lapis outline-none placeholder:text-lapis/35 focus:border-gold focus:ring-2 focus:ring-gold/20"
                            />
                            <button
                              type="button"
                              disabled={savingId === inquiry.id || noteValue === inquiry.managerNotes}
                              onClick={() => void patchInquiry(inquiry, { managerNotes: noteValue })}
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
