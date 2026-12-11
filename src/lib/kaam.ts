import { prisma } from "@/lib/prisma";

/**
 * "Aaj ke kaam": people from the recent WhatsApp chats who need a reply today
 * (replacement, a new order, or an unanswered message), each with a ready text.
 * The list is loaded by scripts/load-kaam.ts and kept in the Setting table, so no schema change is needed.
 */
export type KaamType = "replace" | "buy" | "reply" | "lead" | "win";

export interface KaamItem {
  id: string;
  phone: string; // digits with country code, e.g. 9198xxxxxxxx
  type: KaamType;
  service: string;
  issue: string; // what the person asked, in short
  last: string; // when they last wrote, e.g. "8 Dec 13:49"
  msg: string; // the ready reply; the admin still presses Send in WhatsApp
  done?: boolean;
  when?: "now" | "next" | "win" | "kal"; // now = first batch, next = second batch, win = old customers with a small discount, kal = tomorrow morning; missing means now
  changedAt?: number; // last time "done" was set or the item was (re)made; older phone taps are ignored
  auto?: boolean; // closed by the list update (moved to group, skipped, old), not sent by you: not counted in the sprint
  skip?: boolean; // you tapped "Ho gaya" without sending: never put back on the list
  toGroup?: boolean; // last chat too old for a 1-to-1 message: goes to the group list instead
}

export interface KaamList {
  made: string; // when the list was made, e.g. "8 Dec 2026"
  madeAt?: number; // same, as a timestamp: the home page reminds to take a new backup after a day
  items: KaamItem[];
}

export const KAAM_KEY = "kaam_list";

export async function getKaam(): Promise<KaamList> {
  const s = await prisma.setting.findUnique({ where: { key: KAAM_KEY } });
  if (!s) return { made: "", items: [] };
  try {
    const v = JSON.parse(s.value) as KaamList;
    return { made: v.made ?? "", madeAt: v.madeAt, items: Array.isArray(v.items) ? v.items : [] };
  } catch {
    return { made: "", items: [] };
  }
}

export async function saveKaam(list: KaamList) {
  const value = JSON.stringify(list);
  await prisma.setting.upsert({ where: { key: KAAM_KEY }, create: { key: KAAM_KEY, value }, update: { value } });
}
