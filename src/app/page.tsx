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
import { getCategories, getProducts, getDeliveryProofs } from "@/lib/queries";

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
        <StorefrontExplorer categories={categories} products={products} />
        <ProofWall proofs={proofs} />
        <FaqSection />
      </main>
      <Footer />

      {/* Global client overlays */}
      <CartDrawer />
      <DeliveryToast proofs={proofs} />
      <OfferPopup />
      <MobileCartBar />
    </>
  );
}
