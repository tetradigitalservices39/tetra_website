"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { useCart, selectItemCount } from "@/store/cart";

export function CartButton() {
  const count = useCart(selectItemCount);
  const openCart = useCart((s) => s.openCart);

  // Avoid SSR/CSR count mismatch from persisted localStorage state.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  return (
    <button
      onClick={openCart}
      aria-label="Open cart"
      className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card transition-colors hover:bg-foreground/[0.09]"
    >
      <ShoppingBag className="h-5 w-5" />
      {hydrated && count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-r from-brand-600 to-violetx-600 px-1 text-[11px] font-bold text-white"
        >
          {count}
        </motion.span>
      )}
    </button>
  );
}
