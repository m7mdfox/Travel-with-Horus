"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

export function PhotoGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;

  const close = useCallback(() => setIndex(null), []);
  const next = useCallback(
    () => setIndex((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length],
  );
  const prev = useCallback(
    () => setIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close, next, prev]);

  const tiles = images.slice(0, 3);
  const hidden = Math.max(0, images.length - tiles.length);

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {tiles.map((src, i) => (
          <motion.button
            key={`${src}-${i}`}
            type="button"
            onClick={() => setIndex(i)}
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className={`group relative overflow-hidden rounded-sm border border-gold/30 ${
              i === 0 ? "col-span-2 row-span-2" : "col-span-1"
            }`}
            aria-label={`Open photo ${i + 1} of ${images.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${title} — photo ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                i === 0 ? "h-56 sm:h-[330px]" : "h-[106px] sm:h-[159px]"
              }`}
            />
            <span className="absolute inset-0 bg-lapis/0 transition-colors duration-300 group-hover:bg-lapis/20" />
            <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-cream/85 text-lapis opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
              <Expand size={13} />
            </span>
            {i === 2 && hidden > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-lapis/60 font-display text-lg font-semibold text-cream">
                +{hidden} photos
              </span>
            )}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open && index !== null && (
          <motion.div
            className="fixed inset-0 z-[80] flex flex-col bg-lapis/95 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} photo gallery`}
            onClick={close}
          >
            <div className="flex items-center justify-between px-5 py-4 text-cream">
              <span className="text-[10px] font-bold tracking-[0.32em] uppercase">
                {index + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={close}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/30 text-cream transition-colors hover:border-gold hover:text-gold"
                aria-label="Close gallery"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 pb-10 sm:px-16">
              <motion.img
                key={images[index]}
                src={images[index]}
                alt={`${title} — photo ${index + 1}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[76vh] max-w-full rounded-sm border border-gold/30 object-contain shadow-2xl"
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 bg-lapis/50 text-cream transition-colors hover:border-gold hover:text-gold sm:left-6"
                aria-label="Previous photo"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-2 flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 bg-lapis/50 text-cream transition-colors hover:border-gold hover:text-gold sm:right-6"
                aria-label="Next photo"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div
              className="flex justify-center gap-2 overflow-x-auto px-4 pb-5"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((src, i) => (
                <button
                  key={`${src}-thumb`}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-sm border transition-all ${
                    i === index ? "border-gold opacity-100" : "border-cream/20 opacity-55 hover:opacity-90"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
