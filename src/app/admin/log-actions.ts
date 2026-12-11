"use server";

import { prisma } from "@/lib/prisma";

/** Kinds of WhatsApp chats opened from the admin panel (for the Logs page). */
const KINDS = ["lead-manual", "new-lead", "renew-manual", "delivery", "sale", "kaam", "group"] as const;

/** Records that a WhatsApp chat was opened from a link outside the send queue. */
export async function logWhatsApp(kind: (typeof KINDS)[number], phone: string, refId?: string) {
  if (!KINDS.includes(kind)) return;
  const digits = phone.replace(/\D/g, "").slice(0, 15);
  if (!digits) return;
  await prisma.messageLog.create({ data: { kind, phone: digits, refId: refId ?? null } });
}
