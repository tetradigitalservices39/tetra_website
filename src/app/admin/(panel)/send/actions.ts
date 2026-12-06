"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { QueueKind } from "./types";

/**
 * Called when the admin taps "WhatsApp kholo" in the queue. It only records
 * that the chat was opened; the message itself is sent by the admin, by hand.
 */
export async function markOpened(kind: QueueKind, id: string, phone: string) {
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
  await prisma.messageLog.create({ data: { phone, kind, refId: id } });
  revalidatePath("/admin");
  revalidatePath("/admin/logs");
}

/** Lead said no / wrong number: take it out of every queue. */
export async function dropLead(id: string) {
  await prisma.lead.update({ where: { id }, data: { status: "DROPPED" } });
  revalidatePath("/admin/leads");
}
