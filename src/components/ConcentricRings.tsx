"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { brandGlyphs } from "@/lib/brands.generated";
import { products } from "@/lib/catalog";
import { useCart } from "@/store/cart";
import { formatPaise } from "@/lib/utils";

const MONO: Record<string, { label: string; from: string; to: string }> = {
  "jiohotstar-super": { label: "JH", from: "#38bdf8", to: "#4338ca" },
  "zee5-premium": { label: "Z5", from: "#e879f9", to: "#7e22ce" },
  "microsoft-365-family": { label: "365", from: "#38bdf8", to: "#1d4ed8" },
  "xbox-game-pass-ultimate": { label: "Xb", from: "#4ade80", to: "#059669" },
  "sonyliv-premium": { label: "SL", from: "#64748b", to: "#1e293b" },
  "jiosaavn-pro": { label: "JS", from: "#4ade80", to: "#0d9488" },
  "midjourney-standard": { label: "MJ", from: "#e2e8f0", to: "#94a3b8" },
  "procreate-dreams": { label: "Pr", from: "#f97316", to: "#d97706" },
};

interface RingDef {
  r: number;
  n: number;
  dur: number;
  dir: 1 | -1;
}

// Seconds per full turn: quick enough that the motion is clearly visible.
const DESKTOP: RingDef[] = [
  { r: 150, n: 3, dur: 24, dir: 1 },
  { r: 240, n: 4, dur: 30, dir: -1 },
  { r: 330, n: 5, dur: 36, dir: 1 },
  { r: 420, n: 5, dur: 42, dir: -1 },
  { r: 510, n: 5, dur: 50, dir: 1 },
  { r: 600, n: 6, dur: 58, dir: -1 },
  { r: 690, n: 6, dur: 66, dir: 1 },
];

const MOBILE: RingDef[] = [
  { r: 175, n: 4, dur: 26, dir: 1 },
  { r: 245, n: 5, dur: 32, dir: -1 },
  { r: 315, n: 6, dur: 40, dir: 1 },
  { r: 385, n: 6, dur: 48, dir: -1 },
];

const allLogos = products.map((p) => ({ slug: p.slug, name: p.name, id: p.id }));
const productBySlug = new Map(products.map((p) => [p.slug, p]));

// Each visit gets slightly different speeds; directions always alternate ring by ring
// (clockwise, anti-clockwise, clockwise, ...), starting either way at random.
function buildRings(defs: RingDef[]) {
  let idx = 0;
  const first: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  return defs.map((def, ri) => {
    const ring = { ...def, dur: Math.round(def.dur * (0.75 + Math.random() * 0.6)), dir: (ri % 2 === 0 ? first : -first) as 1 | -1 };
    const logos: { slug: string; name: string; id: string }[] = [];
    for (let i = 0; i < ring.n && idx < allLogos.length; i++, idx++) {
      logos.push(allLogos[idx]);
    }
    return { ...ring, logos };
  });
}

export function ConcentricRings() {
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [hoveredRing, setHoveredRing] = useState<number | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const addItem = useCart((s) => s.addItem);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    setMobile(mq.matches);
    setMounted(true);
    const h = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  const handleClick = useCallback(
    (slug: string) => {
      const seed = productBySlug.get(slug);
      if (seed) addItem({ ...seed, currency: "INR", active: true, stock: 99 }, 1);
    },
    [addItem]
  );

  const rings = useMemo(() => (mounted ? buildRings(mobile ? MOBILE : DESKTOP) : []), [mounted, mobile]);

  if (!mounted) return null;

  const tile = mobile ? 34 : 50;
  const maskGrad = mobile
    ? "radial-gradient(ellipse 70% 42% at 50% 42%, transparent 0%, transparent 45%, rgba(0,0,0,0.25) 62%, rgba(0,0,0,0.55) 80%, rgba(0,0,0,0.7) 100%)"
    : "radial-gradient(ellipse 48% 48% at 50% 42%, transparent 0%, transparent 30%, rgba(0,0,0,0.12) 50%, rgba(0,0,0,0.55) 72%, black 100%)";

  return (
    <div
      className={`absolute inset-0 overflow-hidden${mobile ? " pointer-events-none opacity-70" : ""}`}
      aria-hidden="true"
      style={{ maskImage: maskGrad, WebkitMaskImage: maskGrad }}
    >
      <style>{`
        @keyframes orbit{to{transform:rotate(1turn)}}
        @keyframes bob{0%,100%{translate:0 0}50%{translate:0 -7px}}
        @keyframes ring-pulse{0%,100%{opacity:.35}50%{opacity:1}}
        @keyframes drift-a{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(8%,6%) scale(1.15)}}
        @keyframes drift-b{0%,100%{transform:translate(0,0) scale(1.1)}50%{transform:translate(-10%,-4%) scale(.95)}}
        .ring-orbit,.logo-counter{animation-name:orbit;animation-timing-function:linear;animation-iteration-count:infinite;animation-duration:var(--dur)}
        /* Reduce motion: keep the background moving, just slower. */
        @media(prefers-reduced-motion:reduce){
          .ring-orbit,.logo-counter{animation-duration:calc(var(--dur) * 2.5)}
          .logo-bob{animation:none}
        }
      `}</style>

      {/* Two soft colour blobs drifting behind the rings */}
      <div className="keep-motion absolute -left-[10%] -top-[20%] h-[70%] w-[60%] rounded-full bg-brand-400/15 blur-3xl" style={{ animation: "drift-a 14s ease-in-out infinite" }} />
      <div className="keep-motion absolute -right-[10%] top-[5%] h-[60%] w-[50%] rounded-full bg-sun-500/20 blur-3xl" style={{ animation: "drift-b 17s ease-in-out infinite" }} />

      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2">
        {rings.map((ring, ri) => {
          const paused = hoveredRing === ri;
          return (
            <div key={ri}>
              <div
                className={`keep-motion absolute left-1/2 top-1/2 rounded-full border ${ri % 2 === 0 ? "border-brand-400/30" : "border-dashed border-sun-500/60"}`}
                style={{
                  width: ring.r * 2,
                  height: ring.r * 2,
                  marginLeft: -ring.r,
                  marginTop: -ring.r,
                  animation: `ring-pulse ${4 + ri * 0.7}s ease-in-out ${ri * 0.4}s infinite`,
                }}
              />

              <div
                className="keep-motion ring-orbit absolute left-1/2 top-1/2"
                style={{
                  width: ring.r * 2,
                  height: ring.r * 2,
                  marginLeft: -ring.r,
                  marginTop: -ring.r,
                  ["--dur" as string]: `${ring.dur}s`,
                  animationDirection: ring.dir === -1 ? "reverse" : "normal",
                  animationPlayState: paused ? "paused" : "running",
                  willChange: "transform",
                }}
              >
                {ring.logos.map((logo, li) => {
                  const angleDeg = (360 / ring.logos.length) * li;
                  const rad = (angleDeg * Math.PI) / 180;
                  const x = Math.cos(rad) * ring.r;
                  const y = Math.sin(rad) * ring.r;
                  const isHovered = hoveredSlug === logo.slug;
                  const product = productBySlug.get(logo.slug);

                  return (
                    <div
                      key={logo.slug}
                      className="absolute"
                      style={{
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                        width: tile,
                        height: tile,
                        marginLeft: -tile / 2,
                        marginTop: -tile / 2,
                        zIndex: isHovered ? 50 : 1,
                      }}
                      onMouseEnter={() => {
                        setHoveredRing(ri);
                        setHoveredSlug(logo.slug);
                      }}
                      onMouseLeave={() => {
                        setHoveredRing(null);
                        setHoveredSlug(null);
                      }}
                    >
                      <div
                        className="keep-motion logo-counter h-full w-full"
                        style={{
                          ["--dur" as string]: `${ring.dur}s`,
                          animationDirection: ring.dir === 1 ? "reverse" : "normal",
                          animationPlayState: paused ? "paused" : "running",
                          willChange: "transform",
                        }}
                      >
                        <div
                          className="keep-motion logo-bob h-full w-full"
                          style={{ animation: `bob ${3 + ((li + ri) % 3) * 0.6}s ease-in-out ${((li * 0.37 + ri * 0.21) % 1.5).toFixed(2)}s infinite` }}
                        >
                        <button
                          onClick={() => handleClick(logo.slug)}
                          className="group/logo relative block h-full w-full"
                          style={{
                            transform: isHovered ? "scale(1.35)" : "scale(1)",
                            transition: "transform 0.2s ease-out",
                          }}
                          aria-label={`Add ${logo.name} to cart`}
                        >
                          <RingLogo slug={logo.slug} name={logo.name} size={tile} />
                          {isHovered && product && (
                            <div className="absolute left-1/2 -translate-x-1/2 -top-12 whitespace-nowrap rounded-lg bg-card px-3 py-1.5 text-xs font-medium shadow-lg ring-1 ring-border">
                              <span className="text-foreground">{logo.name}</span>
                              <span className="ml-1.5 text-brand-300">{formatPaise(product.pricePaise, { compact: true })}</span>
                            </div>
                          )}
                        </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RingLogo({
  slug,
  name,
  size,
}: {
  slug: string;
  name: string;
  size: number;
}) {
  const g = brandGlyphs[slug];
  const iconSz = Math.round(size * 0.55);

  if (g) {
    return (
      <div
        className="grid place-items-center rounded-2xl bg-white shadow-soft ring-1 ring-black/[0.06] transition-shadow group-hover/logo:shadow-glow dark:bg-white/90"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 24 24"
          width={iconSz}
          height={iconSz}
          fill={g.hex}
        >
          <path d={g.path} />
        </svg>
      </div>
    );
  }

  const m = MONO[slug];
  const label = m?.label ?? name.slice(0, 2);
  return (
    <div
      className="grid place-items-center rounded-2xl font-bold text-white shadow-soft ring-1 ring-black/[0.06] transition-shadow group-hover/logo:shadow-glow"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        background: m ? `linear-gradient(135deg, ${m.from}, ${m.to})` : "linear-gradient(135deg, #38b6ff, #0870b0)",
      }}
    >
      {label}
    </div>
  );
}
