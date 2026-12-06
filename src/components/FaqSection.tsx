"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "How fast is delivery?",
    a: "Most subscriptions are delivered within a few minutes of payment confirmation on WhatsApp. Some annual plans may take up to a couple of hours during peak times.",
  },
  {
    q: "How does checkout work?",
    a: "Add items to your cart and tap “Checkout on WhatsApp”. We pre-fill your order details in a WhatsApp message — just send it, pay, and receive your subscription.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "We accept UPI, bank transfer and popular wallets. Our team shares the exact options on WhatsApp once you place your order.",
  },
  {
    q: "Are the subscriptions genuine?",
    a: "Yes. Every order is verified before handover and backed by replacement support for the full subscription period.",
  },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="container scroll-mt-16 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">FAQ</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-4xl">
          Questions, answered
        </h2>
      </div>

      <div className="mx-auto mt-10 max-w-2xl space-y-3">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div
              key={item.q}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-medium">{item.q}</span>
                <ChevronDown
                  className={cn("h-5 w-5 shrink-0 text-brand-300 transition-transform", isOpen && "rotate-180")}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="px-5 pb-5 text-sm text-muted-foreground">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
