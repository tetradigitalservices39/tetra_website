import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate, planLabel } from "@/lib/stock";
import { OFFER_CODE } from "@/lib/offer";
import { cn } from "@/lib/utils";
import { SendQueue } from "./SendQueue";
import type { QueueItem, QueueKind } from "./types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Message bhejo · Admin", robots: { index: false } };

const DAY = 86400000;

const TABS: { key: QueueKind; label: string; hint: string }[] = [
  { key: "leads", label: "🆕 Naye leads", hint: "Jinhone website par number diya, abhi tak message nahi gaya." },
  { key: "followup", label: "🔁 Follow-up", hint: "Message 3+ din pehle gaya tha, customer abhi tak nahi bane." },
  { key: "renew", label: "⏰ Renewal (7 din)", hint: "Plan agle 7 din me khatam hoga." },
  { key: "expired", label: "⌛ Expire ho gaye", hint: "Pichhle 30 din me plan khatam hua, renew nahi kiya." },
];

async function loadLeads(kind: "leads" | "followup", now: Date): Promise<QueueItem[]> {
  const ago3 = new Date(now.getTime() - 3 * DAY);
  const leads = await prisma.lead.findMany({
    where:
      kind === "leads"
        ? { status: "NEW" }
        : { status: "CONTACTED", OR: [{ contactedAt: { lt: ago3 } }, { contactedAt: null, updatedAt: { lt: ago3 } }] },
    orderBy: kind === "leads" ? { createdAt: "desc" } : { contactedAt: "asc" },
    take: 300,
  });
  const customers = new Set(
    (await prisma.customer.findMany({ where: { phone: { in: leads.map((l) => "91" + l.phone) } }, select: { phone: true } })).map(
      (c) => c.phone
    )
  );
  return leads
    .filter((l) => !customers.has("91" + l.phone))
    .map((l) => {
      const want = l.interest ? l.interest.split(", ")[0] : "";
      return {
        id: l.id,
        phone: "91" + l.phone,
        name: l.name,
        info: [want || "Kuch select nahi kiya", `${fmtDate(l.createdAt)} ko aaya`, l.visits > 1 ? `${l.visits} baar` : ""]
          .filter(Boolean)
          .join(" · "),
        vars: { naam: l.name, chahiye: want || "subscription", code: OFFER_CODE, plan: want, date: "" },
        lang: "H",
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
    take: 300,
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
        lang: s.customer.lang === "E" ? "E" : "H",
      };
    });
}

export default async function SendPage({ searchParams }: { searchParams: { list?: string } }) {
  const kind = (TABS.find((t) => t.key === searchParams.list)?.key ?? "leads") as QueueKind;
  const now = new Date();
  const [leads, followup, renew, expired] = await Promise.all([
    loadLeads("leads", now),
    loadLeads("followup", now),
    loadSales("renew", now),
    loadSales("expired", now),
  ]);
  const lists = { leads, followup, renew, expired };
  const tab = TABS.find((t) => t.key === kind)!;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">📨 Message bhejo</h1>
        <p className="text-sm text-muted-foreground">
          Ek tap → WhatsApp me us customer ki chat khulegi, message pehle se likha hoga. Aap bas <b>Send</b> dabao aur wapas aao, agla number
          tayyar milega.
        </p>
      </div>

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
            {t.label} <span className="opacity-60">{lists[t.key].length}</span>
          </Link>
        ))}
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">{tab.hint}</p>

      <SendQueue key={kind} kind={kind} items={lists[kind]} />
    </div>
  );
}
