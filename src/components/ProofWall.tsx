"use client";

import { motion } from "framer-motion";
import { BadgeCheck, MapPin, Clock } from "lucide-react";
import type { DeliveryProof } from "@/lib/types";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.round(diff / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs} hr ago` : `${Math.round(hrs / 24)} d ago`;
}

export function ProofWall({ proofs }: { proofs: DeliveryProof[] }) {
  const recent = proofs.slice(0, 8);
  return (
    <section id="proof" className="container scroll-mt-16 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
          Live delivery proofs
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-4xl">
          Real orders, delivered just now
        </h2>
        <p className="mt-3 text-muted-foreground">
          A live feed of recent verified deliveries from across India.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {recent.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: i * 0.04 }}
            className="rounded-2xl border border-border bg-card shadow-sm p-4"
          >
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="h-4 w-4" />
              <span className="text-xs font-semibold">Verified delivery</span>
            </div>
            <p className="mt-2 font-display font-semibold">{p.productName}</p>
            <p className="text-sm text-muted-foreground">for {p.buyerName}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {p.city}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {timeAgo(p.createdAt)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
