"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { setPausedUntil } from "@/lib/wa-safety";
import type { QueueKind } from "./types";

/**
 * Called when the admin taps "WhatsApp kholo" in the queue. It only records
 * that the chat was opened; the message itself is sent by the admin, by hand.
 */
export async function markOpened(kind: QueueKind, id: string, phone: string, isNew = false) {
  const now = new Date();
  if (kind === "leads" || kind === "followup") {
    await prisma.lead.updateMany({
      where: { id, status: { in: ["NEW", "CONTACTED"] } },
      data: { status: "CONTACTED", contactedAt: now },
    });
    revalidatePath("/admin/leads");
  } else {
    await prisma.sale.update({ where: { id }, data: { remindedAt: now } });
    revalidatePath("/admin/sales");
  }
  await prisma.messageLog.create({ data: { phone, kind: isNew ? "new-lead" : kind, refId: id } });
  revalidatePath("/admin");
  revalidatePath("/admin/logs");
}

/** Lead said no / wrong number: take it out of every queue. */
export async function dropLead(id: string) {
  await prisma.lead.update({ where: { id }, data: { status: "DROPPED" } });
  revalidatePath("/admin/leads");
}

/** WhatsApp showed "account restricted": stop new-lead messages for `hours`. */
export async function pauseLeads(hours: number) {
  const h = Math.min(Math.max(hours, 1), 24 * 7);
  await setPausedUntil(Date.now() + h * 3600000);
  revalidatePath("/admin/send");
  revalidatePath("/admin/leads");
}

export async function resumeLeads() {
  await setPausedUntil(0);
  revalidatePath("/admin/send");
  revalidatePath("/admin/leads");
}
