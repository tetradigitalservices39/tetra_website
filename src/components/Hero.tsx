"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Zap, Star } from "lucide-react";
import { ConcentricRings } from "./ConcentricRings";
import { Button } from "@/components/ui/button";
import type { DeliveryProof } from "@/lib/types";
import { DeliveryTicker } from "./DeliveryTicker";

export function Hero({ proofs }: { proofs: DeliveryProof[] }) {
  return (
    <section className="relative overflow-hidden">
      {/* Orbiting brand rings + aurora gradient */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-dots opacity-60" />
        <div className="absolute inset-0 bg-aurora" />
        <ConcentricRings />
      </div>

      <div className="container flex flex-col items-center pb-10 pt-10 text-center sm:pb-12 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-4 py-1.5 text-xs text-foreground/80 shadow-soft backdrop-blur"
        >
          <Star className="h-3.5 w-3.5 text-amber-400" />
          Trusted by 25,000+ happy customers
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mt-5 max-w-4xl font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-tight sm:mt-6 sm:text-6xl"
        >
          Netflix, ZEE5, Sony LIV &amp; Prime
          <br />
          <span className="text-gradient">at the</span> <span className="marker">lowest price.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mt-4 max-w-xl text-balance text-[15px] text-muted-foreground sm:mt-5 sm:text-lg"
        >
          Netflix 4K ₹199 · ZEE5 &amp; Sony LIV ₹299/year · Both ₹888 · Prime Video ₹299/year.
          Order on WhatsApp, activated in minutes. No account needed.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="mt-7 flex w-full flex-col items-stretch gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:items-center"
        >
          <Button asChild size="lg" className="btn-glow">
            <a href="#offers">
              See today&apos;s offers <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="hidden sm:inline-flex">
            <a href="#catalog">Browse all plans</a>
          </Button>
        </motion.div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground sm:mt-8 sm:text-sm">
          <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-brand-300" /> Instant delivery</span>
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Secure & verified</span>
          <span className="flex items-center gap-2"><Star className="h-4 w-4 text-amber-400" /> 4.9/5 rating</span>
        </div>
      </div>

      {/* Live ticker pinned under the hero */}
      <div className="border-y border-border bg-card/70">
        <div className="container py-2">
          <DeliveryTicker proofs={proofs} />
        </div>
      </div>
    </section>
  );
}
