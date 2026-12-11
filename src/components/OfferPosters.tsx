import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { brandGlyphs } from "@/lib/brands.generated";
import { activeOffers, fromPrice, offerWaLink, type Offer } from "@/lib/offers";
import { LogoMark } from "./Logo";
import { cn } from "@/lib/utils";

/** Big service logo for a poster: the vector glyph when we have one, else a monogram. */
export function OfferIcon({ offer, className, light }: { offer: Offer; className?: string; light?: boolean }) {
  const g = offer.glyph ? brandGlyphs[offer.glyph] : undefined;
  return (
    <span className={cn("grid place-items-center rounded-2xl shadow-lg", light ? "bg-ink/90" : "bg-white", className)}>
      {g ? (
        <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill={g.hex} aria-hidden="true">
          <path d={g.path} />
        </svg>
      ) : (
        <span className="font-display text-[1.05em] font-extrabold" style={{ color: light ? "#FFCF00" : offer.color }}>
          {offer.mono}
        </span>
      )}
    </span>
  );
}

/** One offer poster: colour block, logo, price, and a WhatsApp button. */
export function OfferPoster({ offer, index = 0 }: { offer: Offer; index?: number }) {
  const light = offer.color.toUpperCase() === "#FFCF00";
  const plan = offer.plans.find((p) => p.price === fromPrice(offer)) ?? offer.plans[0];
  return (
    <article
      className="poster group relative flex aspect-[4/5] w-[72vw] max-w-[290px] shrink-0 snap-center flex-col overflow-hidden rounded-[1.75rem] p-5 shadow-soft transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-[-0.6deg] sm:w-auto sm:max-w-none"
      style={{
        background: `radial-gradient(120% 90% at 100% 0%, ${offer.color2} 0%, transparent 60%), linear-gradient(160deg, ${offer.color} 0%, ${offer.color2} 100%)`,
        color: light ? "#0b2540" : "#fff",
        animationDelay: `${index * 70}ms`,
      }}
    >
      {/* decorative rings + shine */}
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border-[18px] border-white/10" />
      <span aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full border-[14px] border-white/10" />
      <span aria-hidden className="poster-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-white/20 blur-md" />

      <div className="relative flex items-start justify-between gap-2">
        <OfferIcon offer={offer} light={light} className="h-14 w-14 text-xl animate-float" />
        {offer.tag && (
          <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide", light ? "bg-ink text-sun-500" : "bg-sun-500 text-ink")}>
            {offer.tag}
          </span>
        )}
      </div>

      <div className="relative mt-auto">
        <h3 className="font-display text-2xl font-extrabold leading-tight">{offer.name}</h3>
        <p className={cn("mt-1 text-[13px]", light ? "text-ink/75" : "text-white/80")}>{offer.tagline}</p>
        <div className="mt-3 flex items-end gap-2">
          <span className="font-display text-5xl font-black leading-none tracking-tight">₹{plan.price}</span>
          <span className={cn("pb-1 text-xs font-medium", light ? "text-ink/70" : "text-white/75")}>{plan.label}</span>
        </div>
        {plan.note && <p className={cn("mt-1 text-xs line-through", light ? "text-ink/60" : "text-white/60")}>{plan.note}</p>}

        <div className="mt-4 flex items-center gap-2">
          <a
            href={offerWaLink(offer, plan)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-bold transition hover:brightness-105 active:scale-[0.98]",
              light ? "bg-ink text-white" : "bg-white text-ink"
            )}
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp par lo
          </a>
          <Link
            href={`/ott/${offer.slug}`}
            aria-label={`${offer.title} details`}
            className={cn("grid h-11 w-11 place-items-center rounded-xl border transition hover:rotate-12", light ? "border-ink/25" : "border-white/30")}
          >
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>

      <LogoMark className={cn("pointer-events-none absolute right-5 top-[38%] w-16 opacity-20", light ? "text-ink" : "text-white")} />
    </article>
  );
}

/** "Aaj ke offers" — a row of posters (swipe on phones, grid on desktop). */
export function OfferPosters() {
  return (
    <section id="offers" className="scroll-mt-16 py-10 sm:py-16">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Today&apos;s offers</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Aaj ke <span className="marker">offers</span> 🔥
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Netflix, ZEE5, Sony LIV, Prime Video, JioHotstar aur aur bhi — sabse kam rate, WhatsApp par 2 minute me order.
          </p>
        </div>
      </div>
      <div className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:container sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3 xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {activeOffers().map((o, i) => (
          <OfferPoster key={o.slug} offer={o} index={i} />
        ))}
      </div>
    </section>
  );
}
