/** Nubian triangular trim used between sections. */
export function NubianTrim({
  className = "",
  color = "#D4A03E",
  height = 14,
}: {
  className?: string;
  color?: string;
  height?: number;
}) {
  return (
    <div className={`flex w-full items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-current opacity-30" />
      <svg width={height * 6} height={height} viewBox="0 0 84 14" preserveAspectRatio="none">
        <path d="M0 14 7 0l7 14 7-14 7 14 7-14 7 14 7-14 7 14 7-14 7 14 7-14 7 14Z" fill={color} />
      </svg>
      <span className="h-px flex-1 bg-current opacity-30" />
    </div>
  );
}

/** Wide geometric band for section breaks. */
export function NubianBand({
  className = "",
  color = "#D4A03E",
  background = "transparent",
}: {
  className?: string;
  color?: string;
  background?: string;
}) {
  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ background }} aria-hidden="true">
      <svg
        className="h-4 w-full"
        viewBox="0 0 240 16"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 16 10 0l10 16L30 0l10 16L50 0l10 16L70 0l10 16L90 0l10 16 10-16 10 16 10-16 10 16 10-16 10 16 10-16 10 16 10-16 10 16 10-16 10 16 10-16 10 16Z"
          fill={color}
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

export function SectionLabel({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.42em] uppercase ${
        light ? "text-gold" : "text-terracotta"
      }`}
    >
      <span className={`h-px w-8 ${light ? "bg-gold/70" : "bg-terracotta/60"}`} />
      {children}
    </span>
  );
}
