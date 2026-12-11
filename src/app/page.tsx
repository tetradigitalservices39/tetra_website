import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { StorefrontExplorer } from "@/components/StorefrontExplorer";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { DeliveryToast } from "@/components/DeliveryTicker";
import { ProofWall } from "@/components/ProofWall";
import { OfferPopup } from "@/components/OfferPopup";
import { OfferBar } from "@/components/OfferBar";
import { MobileCartBar } from "@/components/MobileCartBar";
import { OfferPosters } from "@/components/OfferPosters";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { getCategories, getProducts, getDeliveryProofs } from "@/lib/queries";
import { activeOffers, fromPrice } from "@/lib/offers";
import { FAQS } from "@/lib/faqs";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import Link from "next/link";

// Storefront reads live data but tolerates a missing DB (seed fallback).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products, proofs] = await Promise.all([
    getCategories(),
    getProducts(),
    getDeliveryProofs(14),
  ]);

  return (
    <>
      <OfferBar />
      <Navbar />
      <main>
        <Hero proofs={proofs} />
        <OfferPosters />
        <Reveal>
          <StorefrontExplorer categories={categories} products={products} />
        </Reveal>
        <Reveal>
          <ProofWall proofs={proofs} />
        </Reveal>
        <Reveal>
          <SeoBlock />
        </Reveal>
        <Reveal>
          <FaqSection />
        </Reveal>
      </main>
      <Footer />

      {/* Global client overlays */}
      <CartDrawer />
      <DeliveryToast proofs={proofs} />
      <OfferPopup />
      <MobileCartBar />
      <JsonLd data={homeLd()} />
    </>
  );
}

/** Plain-text section with the words people search for, linking to each OTT page. */
function SeoBlock() {
  return (
    <section className="container py-10 sm:py-14">
      <div className="rounded-[2rem] border border-border bg-muted/50 p-6 sm:p-10">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Cheapest OTT subscriptions in India — <span className="marker">on WhatsApp</span>
        </h2>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          {SITE_NAME} gives you Netflix Premium 4K, ZEE5 Premium, Sony LIV Premium, Amazon Prime Video, JioHotstar Super,
          FanCode, Sun NXT and Gemini Pro at the lowest price. Most plans are activated on your own number or your TV in
          a few minutes, with full support till the plan ends.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {activeOffers().map((o) => (
            <Link
              key={o.slug}
              href={`/ott/${o.slug}`}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-soft transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-300"
            >
              {o.title} · ₹{fromPrice(o)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function homeLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/tetra-logo.png`,
      contactPoint: { "@type": "ContactPoint", telephone: `+${WHATSAPP_NUMBER}`, contactType: "customer service", availableLanguage: ["English", "Hindi"] },
      sameAs: [`https://wa.me/${WHATSAPP_NUMBER}`],
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "OTT subscription offers",
      itemListElement: activeOffers().map((o, i) => ({ "@type": "ListItem", position: i + 1, name: o.title, url: `${SITE_URL}/ott/${o.slug}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
}
