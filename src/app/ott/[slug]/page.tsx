import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, MessageCircle, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { JsonLd } from "@/components/JsonLd";
import { OfferIcon, OfferPoster } from "@/components/OfferPosters";
import { OFFERS, fromPrice, offerBySlug, offerWaLink } from "@/lib/offers";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return OFFERS.map((o) => ({ slug: o.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const o = offerBySlug.get(params.slug);
  if (!o) return {};
  const title = `${o.title} at ₹${fromPrice(o)} – Lowest Price`;
  const description = `${o.title}: ${o.plans.map((p) => `${p.label} ₹${p.price}`).join(", ")}. ${o.points.join(". ")}. Order on WhatsApp, activated in minutes.`;
  return {
    title,
    description,
    keywords: o.keywords,
    alternates: { canonical: `/ott/${o.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/ott/${o.slug}`, type: "website" },
  };
}

export default function OfferPage({ params }: { params: { slug: string } }) {
  const o = offerBySlug.get(params.slug);
  if (!o) notFound();
  const others = OFFERS.filter((x) => x.slug !== o.slug).slice(0, 4);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: o.title,
      description: o.about,
      brand: { "@type": "Brand", name: SITE_NAME },
      offers: o.plans.map((p) => ({
        "@type": "Offer",
        name: p.label,
        price: p.price,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: `${SITE_URL}/ott/${o.slug}`,
        seller: { "@type": "Organization", name: SITE_NAME },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: o.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: o.title, item: `${SITE_URL}/ott/${o.slug}` },
      ],
    },
  ];

  return (
    <>
      <Navbar />
      <main className="relative">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-dots opacity-60" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-aurora" />
        <div className="container max-w-5xl py-8 sm:py-14">
          <Link href="/#offers" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All offers
          </Link>

          <div className="mt-6 grid items-start gap-10 md:grid-cols-[1fr_300px]">
            <div className="animate-pop-in">
              <OfferIcon offer={o} className="h-16 w-16 text-2xl ring-1 ring-black/5" light={o.color.toUpperCase() === "#FFCF00"} />
              <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {o.title} <span className="marker">₹{fromPrice(o)}</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">{o.about}</p>

              <div className="mt-7 space-y-3">
                {o.plans.map((p) => (
                  <div key={p.label} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
                    <div>
                      <p className="font-semibold">{p.label}</p>
                      {p.note && <p className="text-xs text-muted-foreground line-through">{p.note}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-black">₹{p.price}</span>
                      <a
                        href={offerWaLink(o, p)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-[#0b141a] transition hover:-translate-y-0.5"
                      >
                        <MessageCircle className="h-4 w-4" /> Order
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <ul className="mt-7 grid gap-2 sm:grid-cols-2">
                {o.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sun-500 text-ink">
                      <Check className="h-3 w-3" />
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>

              <h2 className="mt-12 font-display text-2xl font-bold">Kaise milega? (How it works)</h2>
              <ol className="mt-4 grid gap-3 sm:grid-cols-3">
                {["WhatsApp par plan bhejo", "UPI se payment + screenshot", "2–15 minute me chalu ✅"].map((s, i) => (
                  <li key={s} className="rounded-2xl border border-border bg-card p-4 text-sm shadow-soft">
                    <span className="font-display text-2xl font-black text-brand-400">{i + 1}</span>
                    <p className="mt-1 font-medium">{s}</p>
                  </li>
                ))}
              </ol>

              <h2 className="mt-12 font-display text-2xl font-bold">{o.name} FAQ</h2>
              <div className="mt-4 space-y-3">
                {o.faqs.map((f) => (
                  <details key={f.q} className="group rounded-2xl border border-border bg-card p-4 shadow-soft">
                    <summary className="cursor-pointer list-none font-medium marker:hidden">{f.q}</summary>
                    <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>

            <div className="md:sticky md:top-24">
              <div className="mx-auto w-[290px]">
                <OfferPoster offer={o} />
              </div>
            </div>
          </div>

          <h2 className="mt-16 font-display text-2xl font-bold">Aur offers</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((x) => (
              <Link
                key={x.slug}
                href={`/ott/${x.slug}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft transition hover:-translate-y-0.5 hover:shadow-glow"
              >
                <OfferIcon offer={x} className="h-11 w-11 text-sm ring-1 ring-black/5" light={x.color.toUpperCase() === "#FFCF00"} />
                <span>
                  <span className="block text-sm font-semibold">{x.name}</span>
                  <span className="text-xs text-muted-foreground">from ₹{fromPrice(x)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <JsonLd data={ld} />
    </>
  );
}
