import { cn } from "@/lib/utils";
import { TD_MARK_PATHS, TD_MARK_VIEWBOX } from "@/lib/td-logo";

/**
 * Tetra Digital "TD" mark, traced from the original logo.
 * Uses currentColor, so set the colour with a text-* class (default: logo blue).
 */
export function LogoMark({ className }: { className?: string; id?: string }) {
  return (
    <svg viewBox={TD_MARK_VIEWBOX} className={cn("text-brand-400", className)} role="img" aria-label="Tetra Digital logo" fill="currentColor">
      {TD_MARK_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

/** The mark on a sunny-yellow tile, like the WhatsApp group photo. Used in nav/admin headers. */
export function LogoTile({ className }: { className?: string }) {
  return (
    <span className={cn("grid place-items-center rounded-xl bg-sun-500 shadow-sun ring-1 ring-black/5", className)}>
      <LogoMark className="w-[78%] text-brand-400 [filter:saturate(1.15)]" />
    </span>
  );
}

/** Full lockup: tile + wordmark. */
export function LogoLockup({ className, tileClassName }: { className?: string; tileClassName?: string }) {
  return (
    <span className={cn("group flex items-center gap-2.5", className)}>
      <LogoTile className={cn("h-9 w-9 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105", tileClassName)} />
      <span className="font-display text-lg font-bold leading-none tracking-tight">
        Tetra<span className="text-brand-500"> Digital</span>
      </span>
    </span>
  );
}
