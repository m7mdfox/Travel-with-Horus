"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Brand mark. Use the small PNG variants for display and keep the originals
 * as source artwork. The inline SVG is the fallback.
 *
 * The PNG files have a wide empty margin around the artwork, so the image is
 * zoomed inside its frame (default 1.35) to fill the space cleanly.
 */

const SIZE_CLASS = {
  sm: "h-12 w-12",
  md: "h-14 w-14",
  nav: "h-12 w-12 sm:h-16 sm:w-16 lg:h-[68px] lg:w-[68px]",
  lg: "h-[68px] w-[68px]",
  xl: "h-24 w-24",
  "2xl": "h-28 w-28",
} as const;

export type LogoSize = keyof typeof SIZE_CLASS;

export function LogoMark({
  size = "md",
  emblem = false,
  zoom = 1.35,
  className = "",
}: {
  size?: LogoSize;
  emblem?: boolean;
  zoom?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const src = emblem ? "/emblem-sm.png" : "/logo-sm.png";

  useEffect(() => {
    const img = imgRef.current;
    // A 404 can fire before React hydrates, so check the element once mounted.
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  const frame = `relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${SIZE_CLASS[size]} ${className}`;

  if (failed) {
    return (
      <span className={frame}>
        <Emblem dark={emblem} />
      </span>
    );
  }

  return (
    <span className={frame}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt=""
        loading="eager"
        decoding="async"
        aria-hidden="true"
        draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
        style={{ transform: `scale(${zoom})` }}
      />
    </span>
  );
}

function Emblem({ dark }: { dark: boolean }) {
  if (dark) {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#1E4D7B" stroke="#D4A03E" strokeWidth="1.2" />
        <circle cx="32" cy="32" r="25.5" fill="none" stroke="#D4A03E" strokeWidth="0.6" opacity="0.7" />
        <circle cx="42" cy="21" r="4" fill="#D4A03E" />
        <path d="M31 43V18l-9 25h9Z" fill="#FDF9F0" />
        <path d="M35 43V23l8 20h-8Z" fill="#C85A32" />
        <path
          d="M17 46h30M20 50c3 2 6 2 9 0M34 50c3 2 6 2 9 0"
          stroke="#D4A03E"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#FDF9F0" stroke="#D4A03E" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="#D4A03E" strokeWidth="0.5" opacity="0.6" />
      <circle cx="42" cy="21" r="4.2" fill="#D4A03E" />
      <path d="M31 44V17L21 44h10Z" fill="#1E4D7B" />
      <path d="M35 44V22l9 22h-9Z" fill="#C85A32" />
      <path
        d="M17 47h30M20 51c3 1.8 6 1.8 9 0M34 51c3 1.8 6 1.8 9 0"
        stroke="#D4A03E"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark({ light = false, large = false }: { light?: boolean; large?: boolean }) {
  return (
    <span className="flex flex-col leading-none whitespace-nowrap">
      <span
        className={`font-display font-semibold tracking-[0.16em] uppercase ${
          large ? "text-[13px] sm:text-[19px]" : "text-[15px] sm:text-[17px]"
        } ${light ? "text-cream" : "text-lapis"}`}
      >
        Travel with Horus
      </span>
      <span
        className={`mt-1 tracking-[0.42em] uppercase ${
          large ? "text-[9.5px]" : "text-[8.5px]"
        } ${light ? "text-gold" : "text-terracotta"}`}
      >
        Aswan · Egypt
      </span>
    </span>
  );
}
