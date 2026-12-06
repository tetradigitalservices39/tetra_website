// Stock + sales helpers shared by the admin pages (server-only).
import { prisma } from "@/lib/prisma";

export const SERVICES = [
  { key: "prime", name: "Prime Video" },
  { key: "netflix", name: "Netflix" },
  { key: "hotstar", name: "JioHotstar" },
  { key: "youtube", name: "YouTube Premium" },
  { key: "zee5", name: "Zee5" },
  { key: "sony", name: "Sony LIV" },
  { key: "other", name: "Other" },
] as const;
export type ServiceKey = (typeof SERVICES)[number]["key"];
export const serviceName = (k: string) => SERVICES.find((s) => s.key === k)?.name ?? k;

export const SLOT_TYPES = ["TV", "MOBILE", "FULL"] as const;
export type SlotType = (typeof SLOT_TYPES)[number];

/** Normalise any Indian/intl phone to digits with country code (default 91). */
export function normalizePhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10) d = "91" + d;
  return d;
}

export function addMonths(d: Date, m: number): Date {
  const r = new Date(d);
  const day = r.getDate();
  r.setDate(1);
  r.setMonth(r.getMonth() + m);
  const last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
  r.setDate(Math.min(day, last));
  return r;
}

type AccountWithSales = {
  id: string;
  tvSlots: number;
  mobileSlots: number;
  legacyTvUsed: number;
  legacyMobileUsed: number;
  status: string;
  validTill: Date | null;
  sales: { slotType: string; status: string; expiresOn: Date }[];
};

/** Slots currently taken: old-sheet count + active, unexpired sales. A FULL sale takes the whole account. */
export function usage(a: AccountWithSales, now = new Date()) {
  const live = a.sales.filter((s) => s.status === "ACTIVE" && s.expiresOn > now);
  const full = live.some((s) => s.slotType === "FULL");
  const tvUsed = a.legacyTvUsed + live.filter((s) => s.slotType === "TV").length;
  const mobileUsed = a.legacyMobileUsed + live.filter((s) => s.slotType === "MOBILE").length;
  return {
    full,
    tvUsed,
    mobileUsed,
    tvFree: full ? 0 : Math.max(0, a.tvSlots - tvUsed),
    mobileFree: full ? 0 : Math.max(0, a.mobileSlots - mobileUsed),
    untouched: !full && tvUsed === 0 && mobileUsed === 0,
  };
}

export function hasRoom(a: AccountWithSales, slot: SlotType, until: Date, now = new Date()) {
  if (a.status !== "ACTIVE") return false;
  if (a.validTill && a.validTill < until) return false; // account would die before the customer's plan
  const u = usage(a, now);
  if (slot === "FULL") return u.untouched;
  return slot === "TV" ? u.tvFree > 0 : u.mobileFree > 0;
}

/**
 * Pick the account for a new sale: same service, has a free slot of that type and lasts long
 * enough. Fills the fullest account first so empty accounts stay free for FULL/personal sales.
 */
export async function pickAccount(service: string, slot: SlotType, until: Date) {
  const accounts = await prisma.stockAccount.findMany({
    where: { service, status: "ACTIVE" },
    include: { sales: { select: { slotType: true, status: true, expiresOn: true } } },
    orderBy: { createdAt: "asc" },
  });
  const ok = accounts.filter((a) => hasRoom(a, slot, until));
  if (slot === "FULL") return ok[0] ?? null;
  ok.sort((x, y) => {
    const ux = usage(x), uy = usage(y);
    const fx = slot === "TV" ? ux.tvFree : ux.mobileFree;
    const fy = slot === "TV" ? uy.tvFree : uy.mobileFree;
    return fx - fy;
  });
  return ok[0] ?? null;
}

/** "Prime Video · 1 Year", without repeating the service if the plan already names it. */
export function planLabel(service: string, plan: string) {
  const svc = serviceName(service);
  return plan.toLowerCase().includes(svc.toLowerCase()) ? plan : `${svc} · ${plan}`;
}

export function fmtDate(d: Date | null | undefined) {
  return d ? d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
}

/** Delivery message the admin reviews, edits and sends 1:1 from WhatsApp. */
export function deliveryMessage(o: {
  lang: string;
  name: string;
  service: string;
  plan: string;
  slotType: string;
  loginId: string;
  password: string;
  note: string;
  expiresOn: Date;
}) {
  const svc = serviceName(o.service);
  const exp = fmtDate(o.expiresOn);
  const device = o.slotType === "TV" ? "TV" : o.slotType === "MOBILE" ? "Mobile" : "";
  if (o.lang === "E") {
    return [
      `Hi${o.name ? " " + o.name : ""} 👋 Your *${svc}* is ready ✅`,
      ``,
      `📧 ID: ${o.loginId}`,
      o.password ? `🔑 Password: ${o.password}` : null,
      o.note ? `📝 ${o.note}` : null,
      ``,
      `📦 Plan: ${o.plan}${device ? ` (${device})` : ""}`,
      `📅 Valid till: *${exp}*`,
      ``,
      `⚠️ Please don't change the password or share these details.`,
      `Any issue? Just message us here 🙏`,
      ``,
      `*TETRA DIGITAL SERVICES* ❤️`,
    ].filter((l): l is string => l !== null).join("\n");
  }
  return [
    `Hi${o.name ? " " + o.name : ""} 👋 Aapka *${svc}* ready hai ✅`,
    ``,
    `📧 ID: ${o.loginId}`,
    o.password ? `🔑 Password: ${o.password}` : null,
    o.note ? `📝 ${o.note}` : null,
    ``,
    `📦 Plan: ${o.plan}${device ? ` (${device})` : ""}`,
    `📅 Valid till: *${exp}*`,
    ``,
    `⚠️ Password change mat karna aur ye details kisi ko share mat karna.`,
    `Koi bhi dikkat ho toh isi number par message karo 🙏`,
    ``,
    `*TETRA DIGITAL SERVICES* ❤️`,
  ].filter((l): l is string => l !== null).join("\n");
}

export function renewalMessage(o: { lang: string; name: string; service: string; expiresOn: Date }) {
  const svc = serviceName(o.service);
  const exp = fmtDate(o.expiresOn);
  if (o.expiresOn < new Date()) {
    return o.lang === "E"
      ? `Hi${o.name ? " " + o.name : ""} 👋 Your *${svc}* plan expired on *${exp}* ⏰\nRenew today and start watching again ✅\nJust reply *RENEW* 👇\n\n*TETRA DIGITAL SERVICES* ❤️`
      : `Hi${o.name ? " " + o.name : ""} 👋 Aapka *${svc}* plan *${exp}* ko khatam ho gaya hai ⏰\nAaj hi renew karo aur phir se dekhna shuru karo ✅\nBas *RENEW* likh kar bhejo 👇\n\n*TETRA DIGITAL SERVICES* ❤️`;
  }
  return o.lang === "E"
    ? `Hi${o.name ? " " + o.name : ""} 👋 Your *${svc}* plan expires on *${exp}* ⏰\nRenew now to keep watching without any break ✅\nJust reply *RENEW* 👇\n\n*TETRA DIGITAL SERVICES* ❤️`
    : `Hi${o.name ? " " + o.name : ""} 👋 Aapka *${svc}* plan *${exp}* ko khatam ho raha hai ⏰\nAbhi renew karo, bina break ke chalta rahega ✅\nBas *RENEW* likh kar bhejo 👇\n\n*TETRA DIGITAL SERVICES* ❤️`;
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
