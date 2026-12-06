// ----------------------------------------------------------------------------
// WhatsApp Checkout Engine
// ----------------------------------------------------------------------------
// Deterministic, side-effect-free utilities that turn a cart into a wa.me URL.
// Pure functions -> trivially unit/E2E testable and SSR-safe.
//
// Output URL contract (exact):
//   https://wa.me/919772880079?text=<URL_Encoded_Order_Details>
// ----------------------------------------------------------------------------

import { formatPaise, generateOrderReference } from "./utils";
import type { CartLine } from "./types";

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^\d]/g, "") || "919772880079";

export interface CartTotals {
  itemCount: number; // total quantity across all lines
  lineCount: number; // number of distinct products
  subtotalPaise: number;
  discountPaise: number; // reserved for coupons; 0 by default
  totalPaise: number;
}

/**
 * Compute totals from cart lines. Deterministic: same input -> same output.
 * All math is integer paise; only formatting divides by 100.
 */
export function calculateTotals(
  lines: CartLine[],
  opts?: { discountPaise?: number }
): CartTotals {
  const subtotalPaise = lines.reduce(
    (sum, line) => sum + line.pricePaise * line.quantity,
    0
  );
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const discountPaise = Math.min(opts?.discountPaise ?? 0, subtotalPaise);
  const totalPaise = subtotalPaise - discountPaise;

  return {
    itemCount,
    lineCount: lines.length,
    subtotalPaise,
    discountPaise,
    totalPaise,
  };
}

export interface OrderContext {
  reference?: string;
  customerName?: string;
  phone?: string;
  offerCode?: string;
  note?: string;
  siteName?: string;
}

/**
 * Build the human-readable WhatsApp message body using WhatsApp markdown
 * (*bold*, line breaks). This is the RAW (un-encoded) text.
 */
export function buildOrderMessage(
  lines: CartLine[],
  ctx: OrderContext = {},
  totals: CartTotals = calculateTotals(lines)
): string {
  const siteName = ctx.siteName ?? "Tetra Digital Services";
  const reference = ctx.reference ?? generateOrderReference();

  const header = [
    `*${siteName} — New Order*`,
    `*Ref:* ${reference}`,
    ctx.customerName ? `*Name:* ${ctx.customerName}` : null,
    ctx.phone ? `*WhatsApp:* +91 ${ctx.phone}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const itemLines = lines
    .map((line, i) => {
      const lineTotal = line.pricePaise * line.quantity;
      return (
        `${i + 1}. *${line.name}* (${line.duration})\n` +
        `   Qty: ${line.quantity} × ${formatPaise(line.pricePaise)} = ${formatPaise(lineTotal)}`
      );
    })
    .join("\n");

  const summaryParts = [
    `*Subtotal:* ${formatPaise(totals.subtotalPaise)}`,
    totals.discountPaise > 0
      ? `*Discount${ctx.offerCode ? ` (${ctx.offerCode})` : ""}:* -${formatPaise(totals.discountPaise)}`
      : null,
    `*Total:* ${formatPaise(totals.totalPaise)}`,
    `*Items:* ${totals.itemCount}`,
  ]
    .filter(Boolean)
    .join("\n");

  const footer = [
    ctx.note ? `*Note:* ${ctx.note}` : null,
    "",
    "Please confirm and share the payment method. Thank you! 🚀",
  ]
    .filter((v) => v !== null)
    .join("\n");

  // Single source of truth for the layout: header / items / summary / footer.
  return [header, "", "*Order Details:*", itemLines, "", summaryParts, "", footer].join("\n");
}

/**
 * Produce the final, ready-to-open checkout URL.
 * Uses encodeURIComponent so every line break / emoji / markdown char is safe.
 */
export function buildWhatsAppCheckoutUrl(
  lines: CartLine[],
  ctx: OrderContext = {},
  totals: CartTotals = calculateTotals(lines)
): string {
  const message = buildOrderMessage(lines, ctx, totals);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}
