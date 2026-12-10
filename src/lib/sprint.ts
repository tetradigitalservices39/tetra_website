import { prisma } from "@/lib/prisma";

/**
 * Sprint page data, kept in the Setting table (no schema change):
 * - chat_sales: sales per IST day, counted from "<amount> Recived" messages in the WhatsApp backup
 * - winback_pool: old buyers to win back with a small discount, best first
 * - pending_tasks: the bigger to-dos the owner asked to keep track of
 */
export const DAILY_TARGET = 50; // messages per day
export const LAST_DEC = { n: 44, rs: 35464 }; // December 2025, from the WhatsApp chats
export const DEC_GOAL = 36000; // beat last December

export interface ChatSales { upto: number; days: Record<string, { n: number; rs: number }> }
export interface PoolItem { phone: string; last: string; what: string; rs: number; n: number; ly: boolean }
export interface PendingTask { id: string; text: string; done?: boolean }

async function read<T>(key: string, fallback: T): Promise<T> {
  const s = await prisma.setting.findUnique({ where: { key } });
  if (!s) return fallback;
  try {
    return JSON.parse(s.value) as T;
  } catch {
    return fallback;
  }
}

export const getChatSales = () => read<ChatSales>("chat_sales", { upto: 0, days: {} });
export const getPool = () => read<{ made: string; items: PoolItem[] }>("winback_pool", { made: "", items: [] });
export const getPending = () => read<PendingTask[]>("pending_tasks", []);

export async function savePending(list: PendingTask[]) {
  const value = JSON.stringify(list);
  await prisma.setting.upsert({ where: { key: "pending_tasks" }, create: { key: "pending_tasks", value }, update: { value } });
}

/** Calendar day in India time, e.g. "2026-12-10". */
export function istDay(d: Date) {
  return new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
}
