"use client";

import { motion } from "framer-motion";
import { Check, Plus, Zap } from "lucide-react";
import { useCart } from "@/store/cart";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "./BrandLogo";
import { formatPaise, discountPercent } from "@/lib/utils";
import type { Product } from "@/lib/types";

/** Compact on phones (2 per row), roomier from `sm` up. */
export function ProductCard({ product }: { product: Product }) {
  const addItem = useCart((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const off = discountPercent(product.pricePaise, product.mrpPaise);

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.3 }}
      className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-sm transition-shadow hover:shadow-lg sm:p-5"
    >
      <div className="mb-3 flex items-start justify-between gap-2 sm:mb-4">
        <BrandLogo slug={product.slug} name={product.name} size="md" />
        <div className="flex flex-col items-end gap-1">
          {off > 0 && <Badge variant="success" className="px-2 text-[11px]">{off}% OFF</Badge>}
          {product.badge && <Badge variant="accent" className="hidden px-2 text-[11px] sm:inline-flex">{product.badge}</Badge>}
        </div>
      </div>

      <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug sm:text-base">{product.name}</h3>
      <p className="mt-1 hidden line-clamp-2 text-sm text-muted-foreground sm:block">{product.description}</p>

      <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground sm:mt-3">
        <Zap className="h-3.5 w-3.5 shrink-0 text-brand-300" />
        <span className="truncate">{product.duration}<span className="hidden sm:inline"> · Instant delivery</span></span>
      </div>

      <div className="mt-auto pt-3 sm:flex sm:items-end sm:justify-between sm:pt-4">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-lg font-bold text-foreground sm:text-xl">
            {formatPaise(product.pricePaise, { compact: true })}
          </span>
          {product.mrpPaise && product.mrpPaise > product.pricePaise && (
            <span className="text-xs text-muted-foreground line-through sm:text-sm">
              {formatPaise(product.mrpPaise, { compact: true })}
            </span>
          )}
        </div>
        <Button
          size="sm"
          onClick={handleAdd}
          aria-label={`Add ${product.name} to cart`}
          className="mt-2 h-9 w-full sm:mt-0 sm:w-auto sm:min-w-[92px]"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add
            </>
          )}
        </Button>
      </div>
    </motion.article>
  );
}
