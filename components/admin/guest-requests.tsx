"use client";

import { useState, type ReactNode } from "react";
import { MessageCircle, Search, Trash2 } from "lucide-react";
import { INQUIRY_STATUS_META } from "@/lib/inquiry";
import { bookingStatusMeta, isActiveBooking } from "@/components/admin/types";

export type GuestRequest = {
  id: string; title: string; fullName: string; reference: string; phone: string; email: string;
  status: string; date: string; travelers: number; extras: string; total: string;
  archived?: boolean;
  notes: string | null; managerNotes: string; details?: ReactNode;
};

function whatsappLink(phone: string, name: string, reference: string) {
  let number = phone.replace(/\D/g, "").replace(/^00/, "");
  if (/^01[0125]\d{8}$/.test(number)) number = "20" + number.slice(1);
  if (!/^[1-9]\d{6,14}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hi ${name}, this is the Travel with Horus team in Aswan. I’m getting in touch about your request ${reference}.`)}`;
}

const actionClass = "min-h-11 rounded-lg border border-gold/55 px-3 py-2 text-sm font-semibold text-lapis hover:bg-sand disabled:opacity-45";
const bookingFilters = [
  { key: "active", label: "Active" },
  { key: "past", label: "Past / Archived" },
  { key: "all", label: "All" },
];

export function GuestRequests({ items, kind, onChanged, onToast }: {
  items: GuestRequest[]; kind: "booking" | "inquiry";
  onChanged: (message: string) => void; onToast: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(kind === "booking" ? "active" : "all");
  const statuses = kind === "booking" ? bookingStatusMeta : INQUIRY_STATUS_META;
  const filtered = items.filter((item) => {
    const matchesFilter = filter === "all" || (kind === "booking"
      ? (filter === "active") === isActiveBooking(item) : item.status === filter);
    const searchable = kind === "booking" ? [item.fullName, item.reference] : [item.fullName, item.reference, item.title, item.phone, item.email];
    return matchesFilter && searchable.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  return (
    <section>
      <div className="mb-5 space-y-3 rounded-xl border border-gold/40 bg-sand/25 p-3">
        {kind === "booking" && (
          <div role="group" aria-label="Booking filters" className="flex flex-wrap gap-2">
            {bookingFilters.map(({ key, label }) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
                className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${filter === key ? "border-lapis bg-lapis text-cream" : "border-gold/55 bg-cream text-lapis hover:bg-sand"}`}>
                {label}
              </button>
            ))}
          </div>
        )}
        <label className="min-w-0 text-sm font-semibold text-lapis">
          <span className="sr-only">Search by guest name or TWH reference</span>
          <span className="mt-1 flex items-center gap-2 rounded-lg border border-gold/55 bg-cream px-3">
            <Search size={16} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by guest name or TWH reference..." className="min-h-11 min-w-0 w-full bg-transparent" />
          </span>
        </label>
        {kind === "inquiry" && <label className="text-sm font-semibold text-lapis">Show status
          <select className="mt-1 block min-h-11 w-full rounded-lg border border-gold/55 bg-cream px-2" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All statuses</option>
            {Object.entries(statuses).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>}
      </div>
      {filtered.length === 0 && <p className="rounded-xl border border-gold/40 p-4 text-lapis">No {kind === "booking" ? "bookings" : "custom trips"} match.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((item) => <GuestCard key={item.id} item={item} kind={kind} status={statuses[item.status]} onChanged={onChanged} onToast={onToast} />)}
      </div>
    </section>
  );
}

function GuestCard({ item, kind, status, onChanged, onToast }: {
  item: GuestRequest; kind: "booking" | "inquiry"; status?: { label: string; className: string };
  onChanged: (message: string) => void; onToast: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const whatsapp = whatsappLink(item.phone, item.fullName, item.reference);
  const finished = ["completed", "cancelled", "closed"].includes(item.status);

  async function save(change: { status?: string; managerNotes?: string; archived?: boolean }, remove = false) {
    if (busy) return;
    if (remove && !window.confirm(`Permanently delete ${item.fullName}'s booking (${item.reference})? This cannot be undone.`)) return;
    if (change.status === "cancelled" && !window.confirm(`Cancel ${item.reference} for ${item.fullName}?`)) return;
    setBusy(true);
    try {
      const response = await fetch(kind === "booking" ? `/api/admin/bookings/${item.id}` : "/api/admin/inquiries", {
        method: remove ? "DELETE" : "PATCH", headers: { "Content-Type": "application/json" },
        body: remove ? undefined : JSON.stringify(kind === "booking" ? change : { id: item.id, ...change }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not save changes. Try again.");
      if (change.managerNotes !== undefined) setNote(null);
      const message = remove ? "Booking deleted." : change.archived === true ? "Booking archived."
        : change.archived === false ? "Booking restored to Active." : change.status === "cancelled" ? "Cancelled." : "Changes saved.";
      onChanged(message);
    } catch (error) {
      onToast(error instanceof Error ? error.message : "Could not save changes. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="min-w-0 rounded-xl border border-gold/45 bg-cream p-4 text-lapis shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-lapis/70">{item.reference}</p>
          <h2 className="mt-1 font-display text-xl font-semibold wrap-anywhere">{item.fullName}</h2>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${status?.className ?? "border-gold"}`}>{status?.label ?? item.status}</span>
        {item.archived && <span className="rounded-full border border-gold/55 px-2.5 py-1 text-xs font-semibold">Archived</span>}
      </div>
      <p className="mt-3 text-sm font-semibold">{item.title}</p>
      <dl className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-sand/35 p-3 text-sm">
        <div><dt className="font-semibold">Travel date</dt><dd>{item.date}</dd></div>
        <div><dt className="font-semibold">Guests</dt><dd>{item.travelers}</dd></div>
        <div className="col-span-2"><dt className="font-semibold">Optional add-ons</dt><dd>{item.extras}</dd></div>
        <div className="col-span-2"><dt className="font-semibold">Final total</dt><dd>{item.total}</dd></div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 text-sm font-bold text-white hover:bg-green-800 sm:w-auto"><MessageCircle size={16} /> Chat on WhatsApp</a>
          : <p className="w-full text-sm">WhatsApp needs a valid guest phone number.</p>}
        {!finished && item.status !== "confirmed" && <button type="button" disabled={busy} className={actionClass} onClick={() => void save({ status: "confirmed" })}>Confirm</button>}
        {!finished && item.status === "confirmed" && <button type="button" disabled={busy} className={actionClass} onClick={() => void save({ status: "completed" })}>Complete</button>}
        {!finished && <button type="button" disabled={busy} className={actionClass} onClick={() => void save({ status: "cancelled" })}>Cancel</button>}
        {kind === "booking" && (
          <>
            {!item.archived && <button type="button" disabled={busy} className={actionClass} onClick={() => void save({ archived: true })}>Archive</button>}
            {!isActiveBooking(item) && <button type="button" disabled={busy} className={actionClass}
              onClick={() => void save({ archived: false, ...(finished ? { status: "pending" } : {}) })}>Restore to Active</button>}
            <button type="button" disabled={busy} className={`${actionClass} inline-flex items-center gap-1.5 text-terracotta`}
              onClick={() => void save({}, true)}><Trash2 size={14} aria-hidden="true" /> Delete</button>
          </>
        )}
      </div>
      <details className="mt-3 border-t border-gold/35">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Contact details and notes</summary>
        <div className="space-y-2 text-sm wrap-anywhere">
          <p><a className="underline" href={`mailto:${item.email}`}>{item.email}</a></p>
          <p><a className="underline" href={`tel:${item.phone}`}>{item.phone}</a></p>
          {item.details}
          {item.notes && <p className="whitespace-pre-wrap">Guest note: {item.notes}</p>}
          <label className="block font-semibold">Team notes
            <textarea rows={2} value={note ?? item.managerNotes} onChange={(event) => setNote(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-gold/55 bg-cream p-2 font-normal" />
          </label>
          <button type="button" className={actionClass} disabled={busy || note === null} onClick={() => void save({managerNotes:note ?? ""})}>Save note</button>
          {kind === "inquiry" && ["new","contacted","quoted"].includes(item.status) && (
            <div className="flex flex-wrap gap-2">
              {item.status === "new" && <button type="button" className={actionClass} disabled={busy} onClick={() => void save({status:"contacted"})}>Mark contacted</button>}
              {item.status !== "quoted" && <button type="button" className={actionClass} disabled={busy} onClick={() => void save({status:"quoted"})}>Mark quote sent</button>}
            </div>
          )}
        </div>
      </details>
    </article>
  );
}
