"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

const STATUSES = ["NEW", "CONTACTED", "CONVERTED", "DROPPED"];

export async function setLeadStatus(fd: FormData) {
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!STATUSES.includes(status)) return;
  await prisma.lead.update({ where: { id }, data: { status, ...(status === "CONTACTED" ? { contactedAt: new Date() } : {}) } });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function saveLeadNote(fd: FormData) {
  const id = String(fd.get("id"));
  await prisma.lead.update({
    where: { id },
    data: { note: String(fd.get("note") ?? "").slice(0, 300), name: String(fd.get("name") ?? "").slice(0, 80) },
  });
  revalidatePath("/admin/leads");
}
