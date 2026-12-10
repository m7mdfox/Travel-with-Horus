"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  Check,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  IMAGE_PRESETS,
  departureStatusMeta,
  type AdminTour,
} from "@/components/admin/types";

type DepartureDraft = { id?: string; date: string; seats: number };
type AddOnDraft = {
  id?: string;
  name: string;
  description: string;
  priceEgp: number;
  priceUsd: number;
};
type DayDraft = { title: string; description: string };

type Draft = {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  summary: string;
  description: string;
  heroImage: string;
  gallery: string[];
  durationDays: number;
  priceEgp: number;
  priceUsd: number;
  maxGroup: number;
  featured: boolean;
  highlights: string[];
  inclusions: string[];
  itinerary: DayDraft[];
  departures: DepartureDraft[];
  addOns: AddOnDraft[];
};

const emptyDraft = (): Draft => ({
  slug: "",
  title: "",
  category: "aswan",
  tagline: "",
  summary: "",
  description: "",
  heroImage: IMAGE_PRESETS[0],
  gallery: [],
  durationDays: 3,
  priceEgp: 0,
  priceUsd: 0,
  maxGroup: 12,
  featured: false,
  highlights: [""],
  inclusions: [""],
  itinerary: [{ title: "", description: "" }],
  departures: [],
  addOns: [],
});

function fromTour(tour: AdminTour): Draft {
  return {
    slug: tour.slug,
    title: tour.title,
    category: tour.category,
    tagline: tour.tagline,
    summary: tour.summary,
    description: tour.description,
    heroImage: tour.heroImage,
    gallery: tour.gallery ?? [],
    durationDays: tour.durationDays,
    priceEgp: tour.priceEgp,
    priceUsd: tour.priceUsd,
    maxGroup: tour.maxGroup,
    featured: tour.featured,
    highlights: tour.highlights.length ? tour.highlights : [""],
    inclusions: tour.inclusions.length ? tour.inclusions : [""],
    itinerary: tour.itinerary.length
      ? tour.itinerary.map((day) => ({ title: day.title, description: day.description }))
      : [{ title: "", description: "" }],
    departures: tour.departures.map((departure) => ({
      id: departure.id,
      date: departure.date.slice(0, 10),
      seats: departure.seats,
    })),
    addOns: tour.addOns.map((addOn) => ({
      id: addOn.id,
      name: addOn.name,
      description: addOn.description,
      priceEgp: addOn.priceEgp,
      priceUsd: addOn.priceUsd,
    })),
  };
}

const inputClass =
  "w-full rounded-sm border border-lapis/15 bg-cream px-3 py-2 text-[12.5px] text-lapis outline-none transition-colors placeholder:text-lapis/30 focus:border-gold focus:ring-2 focus:ring-gold/20";

function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-[9px] font-bold tracking-[0.22em] text-lapis/50 uppercase">
        {label}
      </span>
      {hint && <span className="mt-0.5 block text-[10px] text-lapis/35">{hint}</span>}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

function Section({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-gold/30 px-5 py-5 sm:px-7">
      <h3 className="font-display text-[15px] font-semibold tracking-[0.04em] text-lapis">
        {title}
      </h3>
      {caption && <p className="mt-0.5 text-[11px] text-lapis/45">{caption}</p>}
      <div className="mt-3.5 space-y-3">{children}</div>
    </section>
  );
}

function seatLabel(seats: number) {
  return seats === 0 ? "soldout" : seats <= 4 ? "limited" : "available";
}

const UPLOAD_MAX_BYTES = 8 * 1024 * 1024;
const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Drag-and-drop or pick a photo, watch it upload, and hand the URL back. */
function ImageUpload({
  label,
  onUploaded,
}: {
  label: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const clearPreview = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
  };

  const upload = (file: File) => {
    setError(null);
    const type = (file.type || "").toLowerCase();
    if (!UPLOAD_TYPES.includes(type)) {
      setError("Use a JPG, PNG or WEBP photo. This file is a different type.");
      return;
    }
    if (file.size > UPLOAD_MAX_BYTES) {
      setError(`That photo is ${(file.size / (1024 * 1024)).toFixed(1)} MB. The limit is 8 MB.`);
      return;
    }

    clearPreview();
    const local = URL.createObjectURL(file);
    previewRef.current = local;
    setPreview(local);
    setProgress(0);

    const body = new FormData();
    body.append("file", file);

    const request = new XMLHttpRequest();
    request.open("POST", "/api/admin/upload");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () => {
      setProgress(null);
      let data: { url?: string; error?: string } = {};
      try {
        data = JSON.parse(request.responseText);
      } catch {
        data = {};
      }
      if (request.status >= 200 && request.status < 300 && typeof data.url === "string") {
        clearPreview();
        onUploaded(data.url);
        return;
      }
      clearPreview();
      setError(
        typeof data.error === "string" ? data.error : "The upload failed. Please try again.",
      );
    };
    request.onerror = () => {
      clearPreview();
      setProgress(null);
      setError("Network problem. Please try again.");
    };
    request.send(body);
  };

  const busy = progress !== null;

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (busy) return;
          const file = event.dataTransfer.files?.[0];
          if (file) upload(file);
        }}
        className={`rounded-sm border border-dashed p-3 transition-colors ${
          dragging
            ? "border-terracotta bg-terracotta/10"
            : "border-lapis/25 bg-sand/25 hover:border-gold"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file);
            event.target.value = "";
          }}
        />

        <div className="flex items-center gap-3">
          <span className="relative flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-gold/40 bg-cream">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="h-full w-full object-cover" />
            ) : (
              <UploadCloud size={18} className="text-terracotta" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="flex items-center gap-1.5 rounded-sm bg-terracotta px-3 py-1.5 text-[9px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
            >
              {busy ? <Loader2 size={11} className="animate-spin" /> : <UploadCloud size={11} />}
              {busy ? `Uploading ${progress}%` : label}
            </button>
            <p className="mt-1 text-[10px] text-lapis/40">
              Drag a photo here, or choose a file. JPG, PNG or WEBP · up to 8 MB.
            </p>
          </div>
        </div>

        {busy && (
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-lapis/10">
            <div
              className="h-full bg-terracotta transition-all duration-200"
              style={{ width: `${progress ?? 0}%` }}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 flex items-start gap-1.5 text-[10.5px] leading-snug text-terracotta">
          <AlertTriangle size={11} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function TourEditor({
  open,
  tour,
  onClose,
  onSaved,
  onToast,
}: {
  open: boolean;
  tour: AdminTour | null;
  onClose: () => void;
  onSaved: (message: string) => void;
  onToast: (message: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editing = !!tour;

  useEffect(() => {
    if (!open) return;
    setDraft(tour ? fromTour(tour) : emptyDraft());
    setError(null);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, tour]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const totals = useMemo(
    () => ({
      departures: draft.departures.length,
      seats: draft.departures.reduce((sum, departure) => sum + Number(departure.seats || 0), 0),
    }),
    [draft.departures],
  );

  const save = async () => {
    setError(null);
    if (draft.title.trim().length < 3) {
      setError("Give the tour a title of at least 3 characters.");
      return;
    }

    const payload = {
      ...draft,
      highlights: draft.highlights.filter((item) => item.trim()),
      inclusions: draft.inclusions.filter((item) => item.trim()),
      gallery: draft.gallery.filter((item) => item.trim()),
      itinerary: draft.itinerary.map((day, index) => ({
        day: index + 1,
        title: day.title.trim() || `Day ${index + 1}`,
        description: day.description,
      })),
    };

    setBusy(true);
    try {
      const response = await fetch(editing ? `/api/admin/tours/${tour!.id}` : "/api/admin/tours", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "Could not save the tour.");
        return;
      }
      onSaved(editing ? `"${draft.title}" updated.` : `"${draft.title}" created.`);
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] flex bg-lapis/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit tour" : "Create tour"}
        >
          <button
            type="button"
            aria-label="Close editor"
            onClick={onClose}
            className="hidden flex-1 cursor-default lg:block"
            tabIndex={-1}
          />

          <motion.div
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="ml-auto flex h-full w-full max-w-3xl flex-col bg-cream shadow-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-gold/40 bg-sand/50 px-5 py-4 sm:px-7">
              <div>
                <span className="text-[9px] font-bold tracking-[0.28em] text-terracotta uppercase">
                  {editing ? "Edit journey" : "New journey"}
                </span>
                <h2 className="mt-0.5 font-display text-[20px] leading-tight font-semibold text-lapis">
                  {draft.title || "Untitled journey"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-lapis/20 px-3 py-2 text-[9.5px] font-bold tracking-[0.14em] text-lapis/60 uppercase hover:border-lapis"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void save()}
                  disabled={busy}
                  className="flex items-center gap-1.5 rounded-sm bg-terracotta px-4 py-2 text-[9.5px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
                >
                  {busy ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  {editing ? "Save changes" : "Create tour"}
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto pb-10">
              {error && (
                <p className="mx-5 mt-4 rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-[11.5px] text-terracotta sm:mx-7">
                  {error}
                </p>
              )}

              <Section title="Basic information">
                <Field label="Title">
                  <input
                    value={draft.title}
                    onChange={(event) => set("title", event.target.value)}
                    placeholder="Philae, Nubia & the High Dam"
                    className={inputClass}
                  />
                </Field>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Category">
                    <select
                      value={draft.category}
                      onChange={(event) => set("category", event.target.value)}
                      className={inputClass}
                    >
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="URL slug" hint="Leave empty to keep or auto-build it.">
                    <input
                      value={draft.slug}
                      onChange={(event) => set("slug", event.target.value)}
                      placeholder="philae-nubia-high-dam"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Field label="Tagline">
                  <input
                    value={draft.tagline}
                    onChange={(event) => set("tagline", event.target.value)}
                    placeholder="Three days among the temples and granite islands of Aswan."
                    className={inputClass}
                  />
                </Field>

                <Field label="Short summary" hint="Shown on cards and in search results.">
                  <textarea
                    value={draft.summary}
                    onChange={(event) => set("summary", event.target.value)}
                    rows={2}
                    className={`${inputClass} resize-none`}
                  />
                </Field>

                <Field label="Full description">
                  <textarea
                    value={draft.description}
                    onChange={(event) => set("description", event.target.value)}
                    rows={4}
                    className={`${inputClass} resize-none`}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <Field label="Days">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={draft.durationDays}
                      onChange={(event) => set("durationDays", Number(event.target.value))}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Max group">
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={draft.maxGroup}
                      onChange={(event) => set("maxGroup", Number(event.target.value))}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Price EGP">
                    <input
                      type="number"
                      min={0}
                      value={draft.priceEgp}
                      onChange={(event) => set("priceEgp", Number(event.target.value))}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Price USD">
                    <input
                      type="number"
                      min={0}
                      value={draft.priceUsd}
                      onChange={(event) => set("priceUsd", Number(event.target.value))}
                      className={inputClass}
                    />
                  </Field>
                  <label className="flex items-end pb-2">
                    <span className="flex items-center gap-2 text-[11.5px] text-lapis">
                      <input
                        type="checkbox"
                        checked={draft.featured}
                        onChange={(event) => set("featured", event.target.checked)}
                        className="h-4 w-4 accent-[#C85A32]"
                      />
                      Featured
                    </span>
                  </label>
                </div>
              </Section>

              <Section
                title="Images"
                caption="Upload a photo from your device, pick a house photo, or paste any image URL."
              >
                <div className="flex items-start gap-3">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-sm border border-gold/40 bg-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={draft.heroImage} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <Field label="Hero image URL">
                      <input
                        value={draft.heroImage}
                        onChange={(event) => set("heroImage", event.target.value)}
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </div>

                <ImageUpload label="Upload hero photo" onUploaded={(url) => set("heroImage", url)} />

                <p className="text-[9px] font-bold tracking-[0.22em] text-lapis/50 uppercase">
                  Or pick a house photo
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.map((image) => (
                    <button
                      key={image}
                      type="button"
                      onClick={() => set("heroImage", image)}
                      className={`relative h-11 w-14 overflow-hidden rounded-sm border transition-all ${
                        draft.heroImage === image
                          ? "border-terracotta ring-2 ring-terracotta/30"
                          : "border-lapis/15 opacity-75 hover:opacity-100"
                      }`}
                      title={image}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt="" className="h-full w-full object-cover" />
                      {draft.heroImage === image && (
                        <span className="absolute inset-0 flex items-center justify-center bg-terracotta/35 text-cream">
                          <Check size={13} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-[9px] font-bold tracking-[0.22em] text-lapis/50 uppercase">
                    Gallery
                  </p>
                  {draft.gallery.map((image, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-gold/40 bg-sand">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <ImageIcon size={13} className="text-gold" />
                        )}
                      </span>
                      <input
                        value={image}
                        onChange={(event) => {
                          const gallery = [...draft.gallery];
                          gallery[index] = event.target.value;
                          set("gallery", gallery);
                        }}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        aria-label="Remove image"
                        onClick={() => set("gallery", draft.gallery.filter((_, i) => i !== index))}
                        className="shrink-0 rounded-sm border border-lapis/15 p-2 text-lapis/50 hover:border-terracotta hover:text-terracotta"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}

                  <ImageUpload
                    label="Upload gallery photo"
                    onUploaded={(url) => set("gallery", [...draft.gallery, url])}
                  />

                  <button
                    type="button"
                    onClick={() => set("gallery", [...draft.gallery, ""])}
                    className="flex items-center gap-1 text-[9.5px] font-bold tracking-[0.16em] text-terracotta uppercase hover:text-lapis"
                  >
                    <Plus size={11} /> Add gallery image by URL
                  </button>
                </div>
              </Section>

              <Section title="Day-by-day itinerary">
                {draft.itinerary.map((day, index) => (
                  <div
                    key={index}
                    className="rounded-sm border border-lapis/15 bg-sand/25 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[9px] font-bold tracking-[0.22em] text-terracotta uppercase">
                        Day {index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Move day up"
                          disabled={index === 0}
                          onClick={() => {
                            const next = [...draft.itinerary];
                            [next[index - 1], next[index]] = [next[index], next[index - 1]];
                            set("itinerary", next);
                          }}
                          className="rounded-sm p-1 text-lapis/50 hover:text-lapis disabled:opacity-25"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          aria-label="Move day down"
                          disabled={index === draft.itinerary.length - 1}
                          onClick={() => {
                            const next = [...draft.itinerary];
                            [next[index + 1], next[index]] = [next[index], next[index + 1]];
                            set("itinerary", next);
                          }}
                          className="rounded-sm p-1 text-lapis/50 hover:text-lapis disabled:opacity-25"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          aria-label="Remove day"
                          onClick={() =>
                            set(
                              "itinerary",
                              draft.itinerary.filter((_, i) => i !== index),
                            )
                          }
                          className="rounded-sm p-1 text-lapis/40 hover:text-terracotta"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <input
                      value={day.title}
                      onChange={(event) => {
                        const next = [...draft.itinerary];
                        next[index] = { ...next[index], title: event.target.value };
                        set("itinerary", next);
                      }}
                      placeholder="Day title"
                      className={`${inputClass} mb-2`}
                    />
                    <textarea
                      value={day.description}
                      onChange={(event) => {
                        const next = [...draft.itinerary];
                        next[index] = { ...next[index], description: event.target.value };
                        set("itinerary", next);
                      }}
                      rows={2}
                      placeholder="What happens this day"
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    set("itinerary", [...draft.itinerary, { title: "", description: "" }])
                  }
                  className="flex items-center gap-1 text-[9.5px] font-bold tracking-[0.16em] text-terracotta uppercase hover:text-lapis"
                >
                  <Plus size={11} /> Add day
                </button>
              </Section>

              {(["highlights", "inclusions"] as const).map((key) => (
                <Section
                  key={key}
                  title={key === "highlights" ? "Highlights" : "Inclusions"}
                  caption="One line each. Empty lines are dropped."
                >
                  {draft[key].map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        value={item}
                        onChange={(event) => {
                          const next = [...draft[key]];
                          next[index] = event.target.value;
                          set(key, next);
                        }}
                        placeholder={
                          key === "highlights" ? "Private sunrise entry to Philae" : "Airport transfers"
                        }
                        className={inputClass}
                      />
                      <button
                        type="button"
                        aria-label="Remove line"
                        onClick={() => set(key, draft[key].filter((_, i) => i !== index))}
                        className="shrink-0 rounded-sm border border-lapis/15 p-2 text-lapis/50 hover:border-terracotta hover:text-terracotta"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => set(key, [...draft[key], ""])}
                    className="flex items-center gap-1 text-[9.5px] font-bold tracking-[0.16em] text-terracotta uppercase hover:text-lapis"
                  >
                    <Plus size={11} /> Add line
                  </button>
                </Section>
              ))}

              <Section
                title="Departure dates"
                caption={`${totals.departures} dates · ${totals.seats} seats open. Status follows the seat count.`}
              >
                {draft.departures.map((departure, index) => {
                  const status = seatLabel(Number(departure.seats) || 0);
                  return (
                    <div
                      key={departure.id ?? index}
                      className="grid grid-cols-[1fr_5rem_auto_auto] items-center gap-2 rounded-sm border border-lapis/15 bg-sand/25 p-2"
                    >
                      <input
                        type="date"
                        value={departure.date}
                        aria-label="Departure date"
                        onChange={(event) => {
                          const next = [...draft.departures];
                          next[index] = { ...next[index], date: event.target.value };
                          set("departures", next);
                        }}
                        className={inputClass}
                      />
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={departure.seats}
                        aria-label="Seats"
                        onChange={(event) => {
                          const next = [...draft.departures];
                          next[index] = { ...next[index], seats: Number(event.target.value) };
                          set("departures", next);
                        }}
                        className={inputClass}
                      />
                      <span
                        className={`rounded-full px-2 py-0.5 text-[8px] font-bold tracking-[0.08em] uppercase ${
                          departureStatusMeta[status]?.className ?? ""
                        }`}
                      >
                        {departureStatusMeta[status]?.label ?? status}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove departure"
                        onClick={() =>
                          set(
                            "departures",
                            draft.departures.filter((_, i) => i !== index),
                          )
                        }
                        className="rounded-sm p-1.5 text-lapis/40 hover:text-terracotta"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    set("departures", [
                      ...draft.departures,
                      { date: new Date().toISOString().slice(0, 10), seats: 8 },
                    ])
                  }
                  className="flex items-center gap-1 text-[9.5px] font-bold tracking-[0.16em] text-terracotta uppercase hover:text-lapis"
                >
                  <CalendarPlus size={12} /> Add departure date
                </button>
              </Section>

              <Section title="Optional add-ons" caption="Priced per traveller.">
                {draft.addOns.map((addOn, index) => (
                  <div key={addOn.id ?? index} className="rounded-sm border border-lapis/15 bg-sand/25 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[9px] font-bold tracking-[0.2em] text-lapis/45 uppercase">
                        Extra {index + 1}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove extra"
                        onClick={() =>
                          set(
                            "addOns",
                            draft.addOns.filter((_, i) => i !== index),
                          )
                        }
                        className="rounded-sm p-1 text-lapis/40 hover:text-terracotta"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <input
                      value={addOn.name}
                      onChange={(event) => {
                        const next = [...draft.addOns];
                        next[index] = { ...next[index], name: event.target.value };
                        set("addOns", next);
                      }}
                      placeholder="Add-on name"
                      className={`${inputClass} mb-2`}
                    />
                    <input
                      value={addOn.description}
                      onChange={(event) => {
                        const next = [...draft.addOns];
                        next[index] = { ...next[index], description: event.target.value };
                        set("addOns", next);
                      }}
                      placeholder="Short description"
                      className={`${inputClass} mb-2`}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={addOn.priceEgp}
                        aria-label="Add-on price in EGP"
                        onChange={(event) => {
                          const next = [...draft.addOns];
                          next[index] = { ...next[index], priceEgp: Number(event.target.value) };
                          set("addOns", next);
                        }}
                        className={inputClass}
                      />
                      <input
                        type="number"
                        min={0}
                        value={addOn.priceUsd}
                        aria-label="Add-on price in USD"
                        onChange={(event) => {
                          const next = [...draft.addOns];
                          next[index] = { ...next[index], priceUsd: Number(event.target.value) };
                          set("addOns", next);
                        }}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    set("addOns", [
                      ...draft.addOns,
                      { name: "", description: "", priceEgp: 0, priceUsd: 0 },
                    ])
                  }
                  className="flex items-center gap-1 text-[9.5px] font-bold tracking-[0.16em] text-terracotta uppercase hover:text-lapis"
                >
                  <Plus size={12} /> Add extra
                </button>
              </Section>
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-gold/40 bg-sand/40 px-5 py-3 sm:px-7">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Discard your changes?")) onClose();
                }}
                className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.16em] text-lapis/45 uppercase hover:text-terracotta"
              >
                <X size={12} /> Discard
              </button>
              <button
                type="button"
                onClick={() => {
                  void save().catch(() => onToast("Could not save the tour."));
                }}
                disabled={busy}
                className="flex items-center gap-1.5 rounded-sm bg-lapis px-5 py-2.5 text-[9.5px] font-bold tracking-[0.16em] text-cream uppercase transition-colors hover:bg-terracotta disabled:opacity-60"
              >
                {busy ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                {editing ? "Save changes" : "Create tour"}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
