import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fmtDate, planLabel } from "@/lib/stock";
import { OFFER_CODE } from "@/lib/offer";
import { isNewLead } from "@/lib/wa-safety";
import type { QueueItem } from "@/app/admin/(panel)/send/types";

/** Builds the Bhejo lists. Used by the Bhejo page and by the offline phone page. */
export const DAY = 86400000;
export const TAKE = 300;
export const CHAT_SOURCES = ["whatsapp-chat", "never-replied"];

export function leadWhere(kind: "leads" | "followup", tag: string, now: Date): Prisma.LeadWhereInput {
  const ago3 = new Date(now.getTime() - 3 * DAY);
  const base: Prisma.LeadWhereInput =
    kind === "leads"
      ? { status: "NEW" }
      : { status: "CONTACTED", OR: [{ contactedAt: { lt: ago3 } }, { contactedAt: null, updatedAt: { lt: ago3 } }] };
  if (tag === "website") return { ...base, source: { notIn: CHAT_SOURCES } };
  if (tag) return { ...base, tag };
  return base;
}

export async function loadLeads(kind: "leads" | "followup", tag: string, now: Date): Promise<QueueItem[]> {
  const where = leadWhere(kind, tag, now);
  const order: Prisma.LeadOrderByWithRelationInput[] =
    kind === "leads"
      ? [{ lastReplyAt: { sort: "desc", nulls: "last" } }, { score: "desc" }, { createdAt: "desc" }]
      : [{ contactedAt: "asc" }];
  // Website leads are fresh: they come first. Then chat leads who replied most recently,
  // and last the people who never replied (most likely to report the message as spam).
  const [website, chat, never] = await Promise.all([
    tag && tag !== "website" ? [] : prisma.lead.findMany({ where: { AND: [where, { source: { notIn: CHAT_SOURCES } }] }, orderBy: kind === "leads" ? { createdAt: "desc" } : order, take: TAKE }),
    tag === "website" || tag === "NRP"
      ? []
      : prisma.lead.findMany({ where: { AND: [where, { source: "whatsapp-chat" }] }, orderBy: order, take: TAKE }),
    tag && tag !== "NRP" ? [] : prisma.lead.findMany({ where: { AND: [where, { source: "never-replied" }] }, orderBy: order, take: TAKE }),
  ]);
  const leads = [...website, ...chat, ...never].slice(0, TAKE);
  const customers = new Set(
    (await prisma.customer.findMany({ where: { phone: { in: leads.map((l) => "91" + l.phone) } }, select: { phone: true } })).map(
      (c) => c.phone
    )
  );
  return leads
    .filter((l) => !customers.has("91" + l.phone))
    .map((l) => {
      const fromChat = CHAT_SOURCES.includes(l.source);
      const want = l.interest ? l.interest.split(", ")[0] : "";
      const asked = l.note.match(/Chat me poocha: ([^;]+)/)?.[1];
      const last = l.note.match(/Last reply: ([^;]+)/)?.[1];
      return {
        id: l.id,
        phone: "91" + l.phone,
        name: l.name,
        info: (fromChat
          ? [want || asked || "Kuch nahi poocha", l.tag, l.score ? `score ${l.score}` : "", last ? `last reply ${last}` : ""]
          : [want || "Kuch select nahi kiya", `${fmtDate(l.createdAt)} ko aaya`, l.visits > 1 ? `${l.visits} baar` : ""]
        )
          .filter(Boolean)
          .join(" · "),
        vars: { naam: l.name, chahiye: want || (fromChat ? "OTT subscription" : "subscription"), code: OFFER_CODE, plan: want, date: "" },
        lang: "H" as const,
        tpl: kind === "leads" && fromChat ? "leadsChat" : kind,
        isNew: isNewLead(l.source),
      };
    });
}

export async function loadSales(kind: "renew" | "expired", now: Date): Promise<QueueItem[]> {
  const ago3 = new Date(now.getTime() - 3 * DAY);
  const sales = await prisma.sale.findMany({
    where:
      kind === "renew"
        ? { status: "ACTIVE", expiresOn: { gte: now, lte: new Date(now.getTime() + 7 * DAY) }, OR: [{ remindedAt: null }, { remindedAt: { lt: ago3 } }] }
        : { status: "ACTIVE", expiresOn: { gte: new Date(now.getTime() - 30 * DAY), lt: now } },
    include: { customer: true },
    orderBy: { expiresOn: kind === "renew" ? "asc" : "desc" },
    take: TAKE,
  });
  // Already renewed = the same customer has a later active sale of the same service.
  const later = await prisma.sale.findMany({
    where: { status: "ACTIVE", customerId: { in: sales.map((s) => s.customerId) }, expiresOn: { gt: now } },
    select: { customerId: true, service: true, expiresOn: true },
  });
  return sales
    .filter((s) => kind === "renew" || !s.remindedAt || s.remindedAt < s.expiresOn) // expired: one reminder after it ends
    .filter((s) => !later.some((x) => x.customerId === s.customerId && x.service === s.service && x.expiresOn > s.expiresOn))
    .map((s) => {
      const plan = planLabel(s.service, s.plan);
      return {
        id: s.id,
        phone: s.customer.phone,
        name: s.customer.name,
        info: `${plan} · ${kind === "renew" ? "khatam" : "khatam hua"} ${fmtDate(s.expiresOn)}${s.remindedAt ? ` · last reminder ${fmtDate(s.remindedAt)}` : ""}`,
        vars: { naam: s.customer.name, plan, date: fmtDate(s.expiresOn), chahiye: plan, code: OFFER_CODE },
        lang: s.customer.lang === "E" ? ("E" as const) : ("H" as const),
        tpl: kind,
        isNew: false,
      };
    });
}

/** Customers whose newest plan ended 30+ days ago and who were not messaged in the last 30 days. */
export async function loadWinback(now: Date): Promise<QueueItem[]> {
  const ago30 = new Date(now.getTime() - 30 * DAY);
  const sales = await prisma.sale.findMany({
    where: { status: { not: "CANCELLED" } },
    select: { id: true, customerId: true, service: true, plan: true, expiresOn: true, remindedAt: true },
    orderBy: { expiresOn: "desc" },
  });
  const newest = new Map<string, (typeof sales)[number]>();
  const recentReminder = new Set<string>();
  for (const s of sales) {
    if (!newest.has(s.customerId)) newest.set(s.customerId, s);
    if (s.remindedAt && s.remindedAt > ago30) recentReminder.add(s.customerId);
  }
  const due = [...newest.values()].filter((s) => s.expiresOn < ago30 && !recentReminder.has(s.customerId)).slice(0, TAKE);
  const customers = new Map(
    (await prisma.customer.findMany({ where: { id: { in: due.map((s) => s.customerId) } } })).map((c) => [c.id, c])
  );
  return due.flatMap((s) => {
    const c = customers.get(s.customerId);
    if (!c) return [];
    const plan = planLabel(s.service, s.plan);
    return [
      {
        id: s.id,
        phone: c.phone,
        name: c.name,
        info: `${plan} · khatam hua ${fmtDate(s.expiresOn)}${s.remindedAt ? ` · last message ${fmtDate(s.remindedAt)}` : ""}`,
        vars: { naam: c.name, plan, date: fmtDate(s.expiresOn), chahiye: plan, code: OFFER_CODE },
        lang: c.lang === "E" ? ("E" as const) : ("H" as const),
        tpl: "winback" as const,
        isNew: false,
      },
    ];
  });
}

