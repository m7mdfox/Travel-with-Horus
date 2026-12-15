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
  departureStatusMeta,
  type AdminTour,
} from "@/components/admin/types";
import { CATEGORY_META } from "@/lib/format";
import { INLINE_TOUR_PHOTO_PREFIX } from "@/lib/inline-tour-photo";

type DepartureDraft = { id?: string; date: string; seats: number };
type AddOnDraft = {
  perPerson: boolean;
  id?: string;
  name: string;
  description: string;
  priceEgp: string;
  priceUsd: string;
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
  priceEgp: string;
  priceUsd: string;
  maxGroup: number;
  featured: boolean;
  highlights: string[];
  inclusions: string[];
  itinerary: DayDraft[];
  departures: DepartureDraft[];
  addOns: AddOnDraft[];
};

const emptyDraft = (heroImage = ""): Draft => ({
  slug: "",
  title: "",
  category: "nile-cruise",
  tagline: "",
  summary: "",
  description: "",
  heroImage,
  gallery: [],
  durationDays: 3,
  priceEgp: "",
  priceUsd: "",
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
    priceEgp: tour.priceEgp === 0 ? "" : String(tour.priceEgp),
    priceUsd: tour.priceUsd === 0 ? "" : String(tour.priceUsd),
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
      priceEgp: addOn.priceEgp === 0 ? "" : String(addOn.priceEgp),
      priceUsd: addOn.priceUsd === 0 ? "" : String(addOn.priceUsd),
      perPerson: addOn.perPerson ?? true,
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

const UPLOAD_TARGET_BYTES = 300_000;

async function preparePhoto(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode().catch(() => {
    throw new Error("This device could not open the photo. Try exporting it as JPEG and uploading it again.");
  });

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot process photos.");

  const resize = (maxSide: number) => {
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  };

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));

  for (let maxSide = 1600; maxSide >= 320; maxSide = Math.floor(maxSide * 0.8)) {
    resize(maxSide);
    const webp = await encode("image/webp");
    const photo = webp?.type === "image/webp" ? webp : await encode("image/jpeg");
    if (!photo || (photo.type !== "image/webp" && photo.type !== "image/jpeg")) {
      throw new Error("This browser could not compress the photo.");
    }
    if (photo.size > UPLOAD_TARGET_BYTES) continue;

    return {
      photo,
      inlineUrl() {
        for (let inlineSide = maxSide; inlineSide >= 160; inlineSide = Math.floor(inlineSide * 0.8)) {
          if (inlineSide !== maxSide) resize(inlineSide);
          for (const quality of [0.82, 0.72, 0.62]) {
            const url = canvas.toDataURL("image/jpeg", quality);
            if (url.startsWith("data:image/jpeg;base64,") && url.length < UPLOAD_TARGET_BYTES) return url;
          }
        }
        throw new Error("The photo is too large to save inline. Try a smaller photo.");
      },
    };
  }
  throw new Error("This photo could not be compressed. Try a smaller photo.");
}

/** Drag-and-drop or pick a photo, watch it upload, and hand the URL back. */
function ImageUpload({
  label,
  onUploaded,
  onBusyChange,
  hasInline,
  disabled = false,
}: {
  label: string;
  onUploaded: (url: string) => void;
  onBusyChange: (busy: boolean) => void;
  hasInline: boolean;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const uploadRef = useRef<AbortController | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(
    () => () => {
      uploadRef.current?.abort();
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const clearPreview = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
  };

  const upload = async (file: File) => {
    if (disabled || uploadRef.current) return;
    setError(null);
    const type = (file.type || "").toLowerCase();
    if (type && !type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) {
      setError("Choose an image file.");
      return;
    }
    clearPreview();
    const controller = new AbortController();
    uploadRef.current = controller;
    onBusyChange(true);
    setPreparing(true);
    const local = URL.createObjectURL(file);
    previewRef.current = local;
    setPreview(local);
    try {
      const { photo, inlineUrl } = await preparePhoto(local);
      if (controller.signal.aborted) return;
      const ext = photo.type === "image/webp" ? "webp" : "jpg";
      const stem = file.name.replace(/\.[^.]+$/, "") || "photo";
      const body = new FormData();
      body.append("file", photo, `${stem}.${ext}`);

      setPreparing(false);
      setProgress(0);
      const request = await new Promise<XMLHttpRequest>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/upload");
        xhr.responseType = "json";
        xhr.timeout = 30_000;
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
        };
        xhr.onload = () => resolve(xhr);
        xhr.onerror = xhr.ontimeout = () => reject(new Error("Network problem. Please try again."));
        xhr.onabort = () => reject(new Error("Upload cancelled."));
        controller.signal.addEventListener("abort", () => xhr.abort(), { once: true });
        xhr.send(body);
      });

      if (controller.signal.aborted) return;
      if (request.status === 501) {
        onUploaded(inlineUrl());
      } else if (request.status === 201 && typeof request.response?.url === "string") {
        onUploaded(request.response.url);
      } else {
        throw new Error(request.response?.error || "The upload failed. Please try again.");
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure instanceof Error ? failure.message : "Could not prepare the photo.");
      }
    } finally {
      uploadRef.current = null;
      onBusyChange(false);
      if (!controller.signal.aborted) {
        clearPreview();
        setPreparing(false);
        setProgress(null);
      }
    }
  };

  const busy = preparing || progress !== null;

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!busy && !disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (busy || disabled) return;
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
          accept="image/*"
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
              disabled={busy || disabled}
              className="flex min-h-12 items-center gap-1.5 rounded-md bg-terracotta px-4 py-2 text-[11px] font-bold tracking-[0.14em] text-cream uppercase transition-colors hover:bg-lapis disabled:opacity-60"
            >
              {busy ? <Loader2 size={11} className="animate-spin" /> : <UploadCloud size={11} />}
              {preparing ? "Compressing photo…" : progress !== null ? `Uploading ${progress}%` : label}
            </button>
            <p className="mt-1 text-[10px] text-lapis/40">
              Drag a photo here or choose one from your device.
            </p>
            {hasInline && (
              <p role="status" className="mt-1.5 inline-block rounded-full border border-gold/40 bg-sand/60 px-2 py-0.5 text-[10px] text-lapis">
                Saved inline for cloud deployment
              </p>
            )}
          </div>
        </div>

        {progress !== null && (
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-lapis/10">
            <div
              className="h-full bg-terracotta transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-[10.5px] leading-snug text-terracotta">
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
  housePhotos,
  categories,
  onClose,
  onSaved,
  onToast,
}: {
  open: boolean;
  tour: AdminTour | null;
  housePhotos: string[];
  categories: string[];
  onClose: () => void;
  onSaved: (message: string) => void;
  onToast: (message: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  const defaultPhoto = housePhotos.includes("/images/philae.jpg") ? "/images/philae.jpg" : housePhotos[0];
  const [busy, setBusy] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [galleryLink, setGalleryLink] = useState("");
  const [heroUploading, setHeroUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploadPending = heroUploading || galleryUploading;

  function housePhotoGrid(forGallery: boolean) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {housePhotos.filter((image) => !failedPhotos.includes(image)).map((image) => {
          const selected = forGallery ? draft.gallery.includes(image) : draft.heroImage === image;
          return (
            <button
              key={image}
              type="button"
              aria-label={`House photo: ${decodeURIComponent(image.split("/").pop() ?? image)}`}
              aria-pressed={selected}
              disabled={busy || (forGallery && (galleryUploading || (!selected && draft.gallery.length >= 12)))}
              onClick={() => {
                if (!forGallery) {
                  set("heroImage", image);
                  return;
                }
                setDraft((current) => {
                  const gallery = current.gallery.includes(image)
                    ? current.gallery.filter((entry) => entry !== image)
                    : current.gallery.length < 12 ? [...current.gallery, image] : current.gallery;
                  return { ...current, gallery };
                });
              }}
              className={`relative h-11 w-14 overflow-hidden rounded-sm border disabled:opacity-40 ${
                selected ? "border-terracotta ring-2 ring-terracotta/30" : "border-lapis/15 hover:border-terracotta"
              }`}
              title={image}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="h-full w-full object-cover"
                onError={() => setFailedPhotos((current) => current.includes(image) ? current : [...current, image])} />
              {selected && (
                <span className="absolute inset-0 grid place-items-center bg-lapis/55 text-cream">
                  <Check size={16} aria-hidden="true" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  const editing = !!tour;

  useEffect(() => {
    if (!open) return;
    setDraft(tour ? fromTour(tour) : emptyDraft(defaultPhoto));
    setAddingCategory(false);
    setGalleryLink("");
    setError(null);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, tour, defaultPhoto]);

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
    if (busy || uploadPending) return;
    setError(null);
    if (draft.title.trim().length < 3) {
      setError("Give the tour a title of at least 3 characters.");
      return;
    }

    const payload = {
      ...draft,
      priceEgp: Number(draft.priceEgp),
      priceUsd: Number(draft.priceUsd),
      addOns: draft.addOns.map((addOn) => ({ ...addOn, priceEgp: Number(addOn.priceEgp), priceUsd: Number(addOn.priceUsd) })),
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
          className="fixed inset-x-0 top-0 z-[65] flex h-dvh bg-lapis/55"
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
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-gold/40 bg-sand/50 px-4 py-2 sm:gap-3 sm:px-7 sm:py-4">
              <div className="min-w-0">
                <span className="text-[9px] font-bold tracking-[0.28em] text-terracotta uppercase">
                  {editing ? "Edit journey" : "New journey"}
                </span>
                <h2 className="mt-0.5 truncate font-display text-base leading-tight font-semibold text-lapis sm:text-xl">
                  {draft.title || "Untitled journey"}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-11 rounded-sm border border-lapis/20 px-3 text-xs font-bold text-lapis hover:border-lapis"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void save()}
                  disabled={busy || uploadPending}
                  className="hidden min-h-11 items-center gap-1.5 rounded-sm bg-terracotta px-4 text-xs font-bold text-cream transition-colors hover:bg-lapis disabled:opacity-60 sm:flex"
                >
                  {busy ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  Save Tour
                </button>
              </div>
            </header>

            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pb-4">
              {error && (
                <p className="mx-5 mt-4 rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-[11.5px] text-terracotta sm:mx-7">
                  {error}
                </p>
              )}

              <Section title="1. Tour Name, Category & Base Price" caption="Give the tour a name guests will recognise, then set the price for one guest in each currency.">
                <Field label="Title">
                  <input
                    value={draft.title}
                    onChange={(event) => set("title", event.target.value)}
                    placeholder="Philae, Nubia & the High Dam"
                    className={inputClass}
                  />
                </Field>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Field label="Category">
                      <select value={addingCategory ? "" : draft.category} className={inputClass}
                        onChange={(event) => {
                          setAddingCategory(event.target.value === "");
                          set("category", event.target.value);
                        }}>
                        {[...new Set([...Object.keys(CATEGORY_META), ...categories, ...(tour ? [tour.category] : [])])].map((value) => (
                          <option key={value} value={value}>{(Object.hasOwn(CATEGORY_META, value) ? CATEGORY_META[value].label : value)}</option>
                        ))}
                        <option value="">+ Add New Category</option>
                      </select>
                    </Field>
                    {addingCategory && <input aria-label="New category name" className={`${inputClass} mt-2`}
                      placeholder="New category name" maxLength={64} value={draft.category}
                      onChange={(event) => set("category", event.target.value)} />}
                  </div>
                  <details className="self-start rounded-lg border border-gold/35 px-3">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm">Tour web address</summary>
                    <div className="pb-3"><Field label="URL slug" hint="Leave empty to keep or auto-build it.">
                    <input
                      value={draft.slug}
                      onChange={(event) => set("slug", event.target.value)}
                      placeholder="philae-nubia-high-dam"
                      className={inputClass}
                    />
                  </Field></div>
                  </details>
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

                <div className="grid gap-3 sm:grid-cols-5">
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
                  <Field label="Price per Guest (EGP)">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={draft.priceEgp}
                      placeholder="0"
                      onChange={(event) => set("priceEgp", event.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Price per Guest (USD)">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={draft.priceUsd}
                      placeholder="0"
                      onChange={(event) => set("priceUsd", event.target.value)}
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
                title="2. Tour Photos"
                caption="Choose a cover photo for the tour card and add more photos for guests to browse."
              >
                <ImageUpload
                  label="Upload Photo from Phone / Device"
                  onUploaded={(url) => set("heroImage", url)}
                  onBusyChange={setHeroUploading}
                  hasInline={INLINE_TOUR_PHOTO_PREFIX.test(draft.heroImage)}
                  disabled={busy}
                />

                <p className="text-[9px] font-bold tracking-[0.22em] text-lapis/50 uppercase">
                  Choose from Saved Photos
                </p>

                {housePhotoGrid(false)}
                <details className="rounded-lg border border-gold/40 px-3">
                  <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Or paste image link</summary>
                  <div className="pb-3">
                    <Field label="Cover photo link">
                      <input value={draft.heroImage} onChange={(event) => set("heroImage", event.target.value)} className={inputClass} />
                    </Field>
                  </div>
                </details>

                <div className="space-y-2">
                  <p className="text-[9px] font-bold tracking-[0.22em] text-lapis/50 uppercase">
                    Gallery
                  </p>
                  <details className="rounded-sm border border-gold/35 bg-sand/25 px-3">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-lapis">
                      Add from house photos
                    </summary>
                    <div className="pb-3">
                      {housePhotoGrid(true)}
                      {draft.gallery.length >= 12 && (
                        <p className="mt-2 text-xs text-lapis/70">Gallery limit reached (12 photos). Tap a selected photo to remove it.</p>
                      )}
                    </div>
                  </details>
                  {draft.gallery.map((image, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-gold/40 bg-sand">
                        {image && !failedPhotos.includes(image) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={image} alt="" className="h-full w-full object-cover"
                            onError={() => setFailedPhotos((current) => current.includes(image) ? current : [...current, image])} />
                        ) : (
                          <ImageIcon size={13} className="text-gold" />
                        )}
                      </span>
                      <span className="grow text-sm">Gallery photo {index + 1}</span>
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
                    onUploaded={(url) => setDraft((current) => ({ ...current, gallery: [...current.gallery, url] }))}
                    onBusyChange={setGalleryUploading}
                    hasInline={draft.gallery.some((url) => INLINE_TOUR_PHOTO_PREFIX.test(url))}
                    disabled={busy || draft.gallery.length >= 12}
                  />

                  <details className="rounded-lg border border-gold/40 px-3">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Or paste gallery image link</summary>
                    <div className="space-y-2 pb-3">
                      <Field label="Gallery photo link">
                        <input value={galleryLink} onChange={(event) => setGalleryLink(event.target.value)} className={inputClass} />
                      </Field>
                      <button type="button" disabled={busy || galleryUploading || draft.gallery.length >= 12 || !galleryLink.trim()}
                        onClick={() => {
                          setDraft((current) => current.gallery.length >= 12 || current.gallery.includes(galleryLink.trim())
                            ? current : { ...current, gallery: [...current.gallery, galleryLink.trim()] });
                          setGalleryLink("");
                        }}
                        className="min-h-11 rounded-md border border-gold px-3 text-sm font-semibold disabled:opacity-50">Add photo</button>
                    </div>
                  </details>
                </div>
              </Section>

              <Section title="3. Day-by-Day Schedule" caption="Describe where guests go and what they do each day.">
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
                    <Field label="Day Title">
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
                    </Field>
                    <Field label="What Happens Today">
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
                    </Field>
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

              <Section title="4. Optional Excursions (Add-Ons)" caption="Add activities guests can choose at checkout and set how each is charged.">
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
                    <Field label="Excursion Name">
                    <input
                      value={addOn.name}
                      onChange={(event) => {
                        const next = [...draft.addOns];
                        next[index] = { ...next[index], name: event.target.value };
                        set("addOns", next);
                      }}
                      aria-label="Excursion Name"
                      placeholder="Excursion Name"
                      className={`${inputClass} mb-2`}
                    />
                    </Field>
                    <input
                      value={addOn.description}
                      onChange={(event) => {
                        const next = [...draft.addOns];
                        next[index] = { ...next[index], description: event.target.value };
                        set("addOns", next);
                      }}
                      aria-label="Add-on note"
                      placeholder="Short note"
                      className={`${inputClass} mb-2`}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Field label="Extra Cost (EGP)">
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={addOn.priceEgp}
                        placeholder="0"
                        aria-label="Extra Cost (EGP)"
                        onChange={(event) => {
                          const next = [...draft.addOns];
                          next[index] = { ...next[index], priceEgp: event.target.value };
                          set("addOns", next);
                        }}
                        className={inputClass}
                      />
                      </Field>
                      <Field label="Extra Cost (USD)">
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={addOn.priceUsd}
                        placeholder="0"
                        aria-label="Extra Cost (USD)"
                        onChange={(event) => {
                          const next = [...draft.addOns];
                          next[index] = { ...next[index], priceUsd: event.target.value };
                          set("addOns", next);
                        }}
                        className={inputClass}
                      />
                      </Field>
                    </div>
                    <label className="mt-3 block text-sm font-semibold text-lapis">How is this charged?
                      <select className={inputClass} value={addOn.perPerson ? "guest" : "group"}
                        onChange={(event) => set("addOns", draft.addOns.map((entry, itemIndex) =>
                          itemIndex === index ? { ...entry, perPerson: event.target.value === "guest" } : entry))}>
                        <option value="guest">Charge per guest</option>
                        <option value="group">One price for the whole group</option>
                      </select>
                    </label>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    set("addOns", [
                      ...draft.addOns,
                      { name: "", description: "", priceEgp: "", priceUsd: "", perPerson: true },
                    ])
                  }
                  className="flex items-center gap-1 text-[9.5px] font-bold tracking-[0.16em] text-terracotta uppercase hover:text-lapis"
                >
                  <Plus size={12} /> Add extra
                </button>
              </Section>
              <details className="border-t border-gold/45">
                <summary className="min-h-12 cursor-pointer px-5 py-3 text-sm font-semibold text-lapis">More tour settings</summary>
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
                      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-sm border border-lapis/15 bg-sand/25 p-2 sm:grid-cols-[minmax(0,1fr)_5rem_auto_auto]"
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
                        className={`${inputClass} col-span-2 min-w-0 sm:col-span-1`}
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
                        className={`${inputClass} col-span-2 min-w-0 sm:col-span-1`}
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

              </details>
            </div>

            <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-gold/40 bg-sand/40 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-7">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Discard your changes?")) onClose();
                }}
                className="flex min-h-12 items-center gap-1.5 px-3 text-sm font-bold text-lapis/70 hover:text-terracotta"
              >
                <X size={12} /> Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void save().catch(() => onToast("Could not save the tour."));
                }}
                disabled={busy || uploadPending}
                className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-md bg-lapis px-4 text-sm font-bold text-cream transition-colors hover:bg-terracotta disabled:opacity-60 sm:flex-none"
              >
                {busy ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                Save Tour
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
