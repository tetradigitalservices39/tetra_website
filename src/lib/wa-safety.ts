// Limits that keep the WhatsApp number safe when the admin opens many chats.
// WhatsApp restricts numbers that start too many new chats too fast, so the
// send queue slows down, stops for the day, and can be paused after a warning.
import { prisma } from "@/lib/prisma";

/**
 * Only NEW numbers are slowed down: website leads and people who never replied
 * (no chat with us yet). Old chats (chat leads, customers) have no timer or limit.
 */
export const NEW_KINDS = ["new-lead"];
/** New chats per day (India time). */
export const NEW_DAILY_LIMIT = 15;
/** Seconds to wait between two new chats. */
export const NEW_GAP_SECONDS = 120;
/** Lead sources that mean we already had a chat with this person. */
export const OLD_CHAT_SOURCES = ["whatsapp-chat"];

export function isNewLead(source: string) {
  return !OLD_CHAT_SOURCES.includes(source);
}

export interface SafetyState {
  used: number;
  limit: number;
  gapSeconds: number;
  /** ms timestamp of the last chat opened in this group (0 if none today). */
  lastAt: number;
  /** ms timestamp until which new-number messages are paused (0 = not paused). */
  pausedUntil: number;
}

const PAUSE_KEY = "wa_pause_until";

/** Midnight today in India time. */
export function istTodayStart(now = new Date()) {
  const day = new Date(now.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
  return new Date(`${day}T00:00:00+05:30`);
}

export async function getPausedUntil(now = new Date()): Promise<number> {
  const s = await prisma.setting.findUnique({ where: { key: PAUSE_KEY } });
  const t = s ? Number(s.value) : 0;
  return t > now.getTime() ? t : 0;
}

export async function setPausedUntil(t: number) {
  await prisma.setting.upsert({ where: { key: PAUSE_KEY }, create: { key: PAUSE_KEY, value: String(t) }, update: { value: String(t) } });
}

export async function getSafety(now = new Date()): Promise<SafetyState> {
  const since = istTodayStart(now);
  const [used, last, pausedUntil] = await Promise.all([
    prisma.messageLog.count({ where: { kind: { in: NEW_KINDS }, createdAt: { gte: since } } }),
    prisma.messageLog.findFirst({ where: { kind: { in: NEW_KINDS }, createdAt: { gte: since } }, orderBy: { createdAt: "desc" } }),
    getPausedUntil(now),
  ]);
  return { used, limit: NEW_DAILY_LIMIT, gapSeconds: NEW_GAP_SECONDS, lastAt: last ? last.createdAt.getTime() : 0, pausedUntil };
}
