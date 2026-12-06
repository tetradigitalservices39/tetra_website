// First-order offer shared by the storefront (client) and the API (server).
export const OFFER_CODE = "WELCOME10";
export const OFFER_PERCENT = 10;

/** WhatsApp offers group ("OTT OFFERS"). Joiners go to the announcements list. */
export const GROUP_LINK = process.env.NEXT_PUBLIC_GROUP_LINK || "https://chat.whatsapp.com/K23Ku4KLmrM94pQh2OqjS2";

/** Short closing lines with the group link, used in every message. */
export function groupLine(lang: string) {
  return lang === "E"
    ? `👥 Join our offers group, lucky members get free gifts 🎁\n${GROUP_LINK}`
    : `👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n${GROUP_LINK}`;
}

/** Any Indian number → plain 10 digits ("" if it doesn't look valid). */
export function phone10(raw: string): string {
  let d = (raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

export function offerDiscountPaise(subtotalPaise: number): number {
  // Whole rupees only, so totals read cleanly (₹149 → ₹15 off → ₹134).
  return Math.round((subtotalPaise * OFFER_PERCENT) / 100 / 100) * 100;
}

/** What /api/lead tells the browser about a number. */
export interface VisitorInfo {
  phone: string;
  kind: "new" | "lead" | "customer";
  /** True when the 10% first-order offer applies (never bought before). */
  eligible: boolean;
  expired: { service: string; on: string }[];
  active: { service: string; till: string }[];
}
