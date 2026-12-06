"use client";

import { Gift } from "lucide-react";
import { useVisitor, useVisitorHydrated } from "@/store/visitor";
import { OFFER_CODE, OFFER_PERCENT } from "@/lib/offer";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

/** Thin strip above the navbar: invites new visitors to unlock 10% OFF. */
export function OfferBar() {
  const { info, openOffer } = useVisitor();
  const hydrated = useVisitorHydrated();
  const base = "block w-full bg-gradient-to-r from-brand-600 to-violetx-600 px-4 py-2 text-center text-[13px] font-medium text-white sm:text-sm";

  if (hydrated && info?.kind === "customer") {
    return (
      <a className={base} href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
        👋 Welcome back! Renew or buy in 1 tap — <u>chat on WhatsApp</u>
      </a>
    );
  }
  if (hydrated && info?.eligible) {
    return (
      <div className={base}>
        🎉 <b>{OFFER_CODE}</b> applied — {OFFER_PERCENT}% OFF on your first order
      </div>
    );
  }
  return (
    <button onClick={openOffer} className={base}>
      <Gift className="-mt-0.5 mr-1.5 inline h-4 w-4" />
      Get {OFFER_PERCENT}% OFF on your first order — <u>unlock now</u>
    </button>
  );
}
