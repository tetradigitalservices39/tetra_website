"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/store/cart";
import { useVisitor } from "@/store/visitor";
import { calculateTotals } from "@/lib/whatsapp";
import { offerDiscountPaise } from "@/lib/offer";
import { formatPaise } from "@/lib/utils";

/** Sticky bottom bar on phones once something is in the cart. */
export function MobileCartBar() {
  const { lines, isOpen, openCart } = useCart();
  const eligible = useVisitor((s) => Boolean(s.info?.eligible));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const sub = calculateTotals(lines).subtotalPaise;
  const totals = calculateTotals(lines, { discountPaise: eligible ? offerDiscountPaise(sub) : 0 });
  const show = mounted && lines.length > 0 && !isOpen;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.25)] backdrop-blur md:hidden"
        >
          <button
            onClick={openCart}
            className="flex h-12 w-full items-center justify-between rounded-2xl bg-gradient-to-r from-brand-600 to-violetx-600 px-4 text-white"
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <ShoppingBag className="h-5 w-5" /> {totals.itemCount} item{totals.itemCount > 1 ? "s" : ""}
            </span>
            <span className="text-base font-bold">
              {formatPaise(totals.totalPaise, { compact: true })} · View cart →
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
