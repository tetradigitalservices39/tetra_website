import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ScrollText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fmtDate, planLabel } from "@/lib/stock";
import { OFFER_CODE } from "@/lib/offer";
import { cn } from "@/lib/utils";
import { getSafety, isNewLead } from "@/lib/wa-safety";
import { Button } from "@/components/ui/button";
import { pauseLeads, resumeLeads } from "./actions";
import { SendQueue } from "./SendQueue";
import type { QueueItem, QueueKind } from "./types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Message bhejo · Admin", robots: { index: false } };

const DAY = 86400000;
const TAKE = 300;
const CHAT_SOURCES = ["whatsapp-chat", "never-replied"];

const TABS: { key: QueueKind; label: string; hint: string }[] = [
  { key: "leads", label: "🆕 Naye leads", hint: "Jinko abhi tak message nahi gaya. Website wale sabse upar, phir jinhone haal me reply kiya tha. Jinhone kabhi reply nahi kiya, wo sabse last." },
  { key: "followup", label: "🔁 Follow-up", hint: "Message 3+ din pehle gaya tha, customer abhi tak nahi bane." },
  { key: "renew", label: "⏰ Renewal (7 din)", hint: "Plan agle 7 din me khatam hoga." },
  { key: "expired", label: "⌛ Expire ho gaye", hint: "Pichhle 30 din me plan khatam hua, renew nahi kiya." },
  { key: "winback", label: "💤 Purane customer", hint: "Plan 30+ din pehle khatam hua, tab se kuch nahi liya. Mahine me ek baar." },
];

const TAGS: { key: string; label: string }[] = [
  { key: "", label: "Sab" },
  { key: "website", label: "🌐 Website" },
  { key: "PRL", label: "Prime" },
  { key: "NFL", label: "Netflix" },
  { key: "YTL", label: "YouTube" },
  { key: "HSL", label: "Hotstar" },
  { key: "ZSL", label: "Zee5/Sony" },
  { key: "OTL", label: "Other OTT" },
  { key: "GEN", label: "General" },
  { key: "NRP", label: "Reply nahi kiya" },
];

function leadWhere(kind: "leads" | "followup", tag: string, now: Date): Prisma.LeadWhereInput {
  const ago3 = new Date(now.getTime() - 3 * DAY);
  const base: Prisma.LeadWhereInput =
    kind === "leads"
      ? { status: "NEW" }
      : { status: "CONTACTED", OR: [{ contactedAt: { lt: ago3 } }, { contactedAt: null, updatedAt: { lt: ago3 } }] };
  if (tag === "website") return { ...base, source: { notIn: CHAT_SOURCES } };
  if (tag) return { ...base, tag };
  return base;
}

async function loadLeads(kind: "leads" | "followup", tag: string, now: Date): Promise<QueueItem[]> {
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

async function loadSales(kind: "renew" | "expired", now: Date): Promise<QueueItem[]> {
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
async function loadWinback(now: Date): Promise<QueueItem[]> {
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

export default async function SendPage({ searchParams }: { searchParams: { list?: string; tag?: string } }) {
  const kind = (TABS.find((t) => t.key === searchParams.list)?.key ?? "leads") as QueueKind;
  const tag = TAGS.find((t) => t.key === searchParams.tag)?.key ?? "";
  const now = new Date();
  const isLead = kind === "leads" || kind === "followup";
  const [leadCount, followCount, renew, expired, winback, items, groups, safety] = await Promise.all([
    prisma.lead.count({ where: leadWhere("leads", "", now) }),
    prisma.lead.count({ where: leadWhere("followup", "", now) }),
    loadSales("renew", now),
    loadSales("expired", now),
    loadWinback(now),
    isLead ? loadLeads(kind, tag, now) : Promise.resolve(null),
    isLead ? prisma.lead.groupBy({ by: ["tag", "source"], where: leadWhere(kind, "", now), _count: { _all: true } }) : Promise.resolve([]),
    getSafety(now),
  ]);
  const counts: Record<QueueKind, number> = { leads: leadCount, followup: followCount, renew: renew.length, expired: expired.length, winback: winback.length };
  const list = items ?? { renew, expired, winback }[kind as "renew" | "expired" | "winback"];
  const tagCounts: Record<string, number> = { "": 0, website: 0 };
  for (const g of groups) {
    const n = g._count._all;
    tagCounts[""] += n;
    if (!CHAT_SOURCES.includes(g.source)) tagCounts.website += n;
    else if (g.tag) tagCounts[g.tag] = (tagCounts[g.tag] ?? 0) + n;
  }
  const tab = TABS.find((t) => t.key === kind)!;
  const pausedUntil = safety.pausedUntil;
  const until = (ms: number) =>
    new Date(ms).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">📨 Message bhejo</h1>
          <p className="text-sm text-muted-foreground">
            Ek tap → WhatsApp me us customer ki chat khulegi, message pehle se likha hoga. Aap bas <b>Send</b> dabao aur wapas aao, agla
            number tayyar milega.
          </p>
        </div>
        <Link href="/admin/logs" className="flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
          <ScrollText className="h-4 w-4" /> Logs
        </Link>
      </div>

      {pausedUntil ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-800 dark:text-red-200">
          <span>
            ⛔ WhatsApp restriction: <b>naye numbers</b> (website wale, jinhone kabhi reply nahi kiya) ko message <b>{until(pausedUntil)}</b> tak band. Purani chats aur customers ko bhej sakte ho.
          </span>
          <form action={resumeLeads}>
            <Button size="sm" variant="outline" className="h-8">Restriction hat gaya</Button>
          </form>
        </div>
      ) : (
        <form action={pauseLeads.bind(null, 24)} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
          <span>WhatsApp ne &quot;account restricted&quot; dikhaya? Naye numbers ko message 24 ghante ke liye rok do.</span>
          <Button size="sm" variant="outline" className="h-8 shrink-0">24 ghante roko</Button>
        </form>
      )}

      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/send?list=${t.key}`}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium",
              t.key === kind ? "border-transparent bg-foreground text-background" : "border-border bg-card"
            )}
          >
            {t.label} <span className="opacity-60">{counts[t.key]}</span>
          </Link>
        ))}
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">{tab.hint}</p>

      {isLead && (
        <div className="-mx-6 -mt-2 flex gap-1.5 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {TAGS.map((t) => (
            <Link
              key={t.key || "all"}
              href={`/admin/send?list=${kind}${t.key ? `&tag=${t.key}` : ""}`}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium",
                t.key === tag ? "border-brand-500 bg-brand-500/10 text-brand-200" : "border-border bg-card text-muted-foreground"
              )}
            >
              {t.label} <span className="opacity-60">{tagCounts[t.key] ?? 0}</span>
            </Link>
          ))}
        </div>
      )}
      {isLead && list.length >= TAKE && (
        <p className="-mt-2 text-xs text-muted-foreground">Ek baar me {TAKE} dikhte hai. Ye ho jaaye to page refresh karo, agle aa jayenge.</p>
      )}

      <SendQueue key={`${kind}-${tag}`} kind={kind} items={list} safety={safety} />
    </div>
  );
}
