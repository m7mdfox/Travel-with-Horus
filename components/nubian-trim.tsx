import { useId } from "react";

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
  const patternId = `nubian-${useId()}`;

  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ background }} aria-hidden="true">
      <svg className="block h-4 w-full" fill="none">
        <pattern id={patternId} width="36" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 1h36M0 15h36M0 13 9 4l9 9 9-9 9 9" stroke={color} />
          <path d="m18 3 3 3-3 3-3-3Z" fill={color} />
        </pattern>
        <rect width="100%" height="16" fill={`url(#${patternId})`} />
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
