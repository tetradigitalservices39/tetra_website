"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from "lucide-react";
import { useCart } from "@/store/cart";
import { useVisitor } from "@/store/visitor";
import { OFFER_CODE, OFFER_PERCENT, offerDiscountPaise, phone10 } from "@/lib/offer";
import { buildWhatsAppCheckoutUrl, calculateTotals } from "@/lib/whatsapp";
import { formatPaise, generateOrderReference } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { BrandLogo } from "./BrandLogo";

export function CartDrawer() {
  const { lines, isOpen, closeCart, increment, decrement, removeItem, clear } = useCart();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const { info, submit } = useVisitor();
  const [phone, setPhone] = useState("");
  const [phoneErr, setPhoneErr] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const eligible = Boolean(info?.eligible);
  const totals = useMemo(() => {
    const sub = calculateTotals(lines).subtotalPaise;
    return calculateTotals(lines, { discountPaise: eligible ? offerDiscountPaise(sub) : 0 });
  }, [lines, eligible]);

  // Typing a full number in the cart unlocks the offer right away.
  const onPhone = async (v: string) => {
    const d = v.replace(/\D/g, "").slice(-10);
    setPhone(d);
    setPhoneErr(null);
    if (d.length === 10) {
      if (!phone10(d)) return setPhoneErr("Please enter a valid mobile number.");
      setChecking(true);
      const r = await submit(d, lines.map((l) => l.name).join(" + "), "cart");
      setChecking(false);
      if ("error" in r) setPhoneErr(r.error);
    }
  };

  const handleCheckout = () => {
    if (!lines.length) return;
    const knownPhone = info?.phone ?? phone10(phone);
    const reference = generateOrderReference();
    const url = buildWhatsAppCheckoutUrl(
      lines,
      {
        reference,
        customerName: name.trim() || undefined,
        phone: knownPhone || undefined,
        offerCode: totals.discountPaise > 0 ? OFFER_CODE : undefined,
        note: note.trim() || undefined,
      },
      totals
    );

    void fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, customerName: name.trim(), phone: knownPhone, lines, whatsappUrl: url }),
    }).catch(() => {});

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            aria-hidden="true"
          />

          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-md flex-col border-l border-border bg-card shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
          >
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-300" />
                <h2 className="font-display text-lg font-semibold">Your Cart</h2>
                <span className="rounded-full bg-foreground/10 px-2 py-0.5 text-xs text-muted-foreground">
                  {totals.itemCount}
                </span>
              </div>
              <button
                onClick={closeCart}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                  <ShoppingBag className="h-12 w-12 opacity-30" />
                  <p className="font-medium">Your cart is empty</p>
                  <p className="text-sm">Add a subscription to get started.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {lines.map((line) => (
                    <li
                      key={line.productId}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-foreground/[0.03] p-3"
                    >
                      <BrandLogo slug={line.slug} name={line.name} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{line.name}</p>
                        <p className="text-xs text-muted-foreground">{line.duration}</p>
                        <p className="text-sm font-semibold text-foreground">
                          {formatPaise(line.pricePaise)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => removeItem(line.productId)}
                          aria-label={`Remove ${line.name}`}
                          className="text-muted-foreground transition-colors hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-1 rounded-lg border border-border">
                          <button
                            onClick={() => decrement(line.productId)}
                            aria-label="Decrease quantity"
                            className="grid h-9 w-9 place-items-center rounded-l-lg hover:bg-foreground/10"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            onClick={() => increment(line.productId)}
                            aria-label="Increase quantity"
                            className="grid h-9 w-9 place-items-center rounded-r-lg hover:bg-foreground/10"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="space-y-4 border-t border-border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                {eligible ? (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-800 dark:text-emerald-200">
                    <Gift className="h-4 w-4 shrink-0" />
                    <span>
                      <b>{OFFER_CODE}</b> applied — {OFFER_PERCENT}% OFF on your first order
                    </span>
                  </div>
                ) : !info ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-phone">WhatsApp number — get {OFFER_PERCENT}% OFF</Label>
                    <div className="flex h-11 items-center rounded-xl border border-border bg-background focus-within:ring-2 focus-within:ring-ring">
                      <span className="border-r border-border px-3 text-sm text-muted-foreground">+91</span>
                      <input
                        id="cart-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        value={phone}
                        onChange={(e) => onPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="h-full w-full bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground"
                      />
                      {checking && <span className="pr-3 text-xs text-muted-foreground">…</span>}
                    </div>
                    {phoneErr && <p className="text-xs text-red-600">{phoneErr}</p>}
                  </div>
                ) : null}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-name">Name</Label>
                    <Input
                      id="cart-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-note">Note</Label>
                    <Input
                      id="cart-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="TV / mobile?"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatPaise(totals.subtotalPaise)}</span>
                  </div>
                  {totals.discountPaise > 0 && (
                    <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
                      <span>Discount ({OFFER_CODE})</span>
                      <span>-{formatPaise(totals.discountPaise)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold">
                    <span>Total</span>
                    <span>{formatPaise(totals.totalPaise)}</span>
                  </div>
                </div>

                <Button variant="whatsapp" size="lg" className="h-12 w-full text-base" onClick={handleCheckout}>
                  <MessageCircle className="h-5 w-5" />
                  Checkout on WhatsApp
                </Button>
                <button
                  onClick={clear}
                  className="w-full text-center text-xs text-muted-foreground transition-colors hover:text-red-400"
                >
                  Clear cart
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
