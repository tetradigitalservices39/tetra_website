// First-order offer shared by the storefront (client) and the API (server).
export const OFFER_CODE = "WELCOME10";
export const OFFER_PERCENT = 10;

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
