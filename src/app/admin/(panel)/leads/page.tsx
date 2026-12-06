import Link from "next/link";
import { Download, MessageCircle, Search, Send } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fmtDate, waLink } from "@/lib/stock";
import { OFFER_CODE, OFFER_PERCENT } from "@/lib/offer";
import { getPausedUntil, isNewLead } from "@/lib/wa-safety";
import { setLeadStatus, saveLeadNote } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WaLink } from "@/components/admin/WaLink";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "NEW", label: "🆕 Naye" },
  { key: "CONTACTED", label: "💬 Baat hui" },
  { key: "CONVERTED", label: "✅ Customer bane" },
  { key: "DROPPED", label: "❌ Chhod diya" },
  { key: "ALL", label: "Sab" },
];

const SOURCE: Record<string, string> = {
  "offer-popup": "10% popup",
  cart: "Cart",
  "return-visit": "Wapas aaya",
  "quickstart-popup": "Popup",
  "whatsapp-chat": "WhatsApp chat",
  "never-replied": "Reply nahi kiya",
};
const CHAT_SOURCES = ["whatsapp-chat", "never-replied"];

// First message to a lead: short, no link (links to strangers look like spam).
function offerMessage(interest: string, source: string) {
  const fromChat = CHAT_SOURCES.includes(source);
  const what = interest ? interest.split(", ")[0] : fromChat ? "OTT subscription" : "subscription";
  return fromChat
    ? `Hi 👋 Tetra Digital Services se. Aapne pehle *${what}* ke baare me poocha tha, abhi bhi chahiye? 😊`
    : `Hi 👋 Tetra Digital Services se. Aapne website par *${what}* dekha tha, abhi bhi chahiye? Pehle order par ${OFFER_PERCENT}% OFF hai (code *${OFFER_CODE}*) 😊`;
}

export default async function LeadsPage({ searchParams }: { searchParams: { t?: string; q?: string } }) {
  const tab = searchParams.t ?? "NEW";
  const q = (searchParams.q ?? "").replace(/\D/g, "").slice(-10);
  const where = {
    ...(tab !== "ALL" ? { status: tab } : {}),
    ...(q ? { phone: { contains: q } } : {}),
  };
  const [leads, counts, pausedUntil] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { lastSeenAt: "desc" }, take: 300 }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
    getPausedUntil(),
  ]);
  const customers = new Set(
    (await prisma.customer.findMany({ where: { phone: { in: leads.map((l) => "91" + l.phone) } }, select: { phone: true } })).map(
      (c) => c.phone.slice(2)
    )
  );
  const count = (k: string) => (k === "ALL" ? counts.reduce((n, c) => n + c._count, 0) : counts.find((c) => c.status === k)?._count ?? 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">👥 Leads</h1>
          <p className="text-sm text-muted-foreground">Website par jisne number diya aur purani WhatsApp chats wale leads, sab yahan. WhatsApp button se {OFFER_PERCENT}% OFF wala message khulega, Send aap dabao.</p>
        </div>
        <div className="flex gap-2">
        <Button asChild variant="whatsapp" size="sm">
          <Link href="/admin/send?list=leads">
            <Send className="h-4 w-4" /> Sabko ek-ek karke bhejo
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <a href="/admin/leads/export">
            <Download className="h-4 w-4" /> Excel (CSV)
          </a>
        </Button>
        </div>
      </div>

      <form className="relative" action="/admin/leads">
        <input type="hidden" name="t" value={tab} />
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input name="q" defaultValue={searchParams.q} placeholder="Number se dhundo" inputMode="numeric" className="h-11 pl-10 text-base sm:text-sm" />
      </form>

      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/leads?t=${t.key}`}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium",
              t.key === tab ? "border-transparent bg-foreground text-background" : "border-border bg-card"
            )}
          >
            {t.label} <span className="opacity-60">{count(t.key)}</span>
          </Link>
        ))}
      </div>

      {leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Is list me abhi koi lead nahi.
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {leads.map((l) => {
            const isCustomer = customers.has(l.phone);
            return (
              <div key={l.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-base font-semibold tabular-nums">+91 {l.phone}</p>
                    {l.name && <p className="text-sm">{l.name}</p>}
                    <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-full bg-muted px-2 py-0.5">{SOURCE[l.source] ?? l.source}</span>
                      {l.tag && <span className="rounded-full bg-muted px-2 py-0.5">{l.tag}</span>}
                      {l.score > 0 && <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-brand-200">score {l.score}</span>}
                      {l.visits > 1 && <span className="rounded-full bg-muted px-2 py-0.5">{l.visits} baar aaya</span>}
                      {isCustomer && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">Customer</span>}
                    </div>
                  </div>
                  <Button asChild variant="whatsapp" size="sm" className="h-10 shrink-0 px-3">
                    <WaLink kind={isNewLead(l.source) ? "new-lead" : "lead-manual"} phone={"91" + l.phone} refId={l.id} disabled={pausedUntil > 0 && isNewLead(l.source)} href={waLink("91" + l.phone, offerMessage(l.interest, l.source))}>
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </WaLink>
                  </Button>
                </div>
                {l.interest && (
                  <p className="mt-2 text-sm">
                    <span className="text-muted-foreground">Chahiye:</span> {l.interest}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  Pehli baar {fmtDate(l.createdAt)} · Last {fmtDate(l.lastSeenAt)}
                  {l.note && <> · 📝 {l.note}</>}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-3">
                  {(["CONTACTED", "CONVERTED", "DROPPED", "NEW"] as const)
                    .filter((s) => s !== l.status)
                    .map((s) => (
                      <form key={s} action={setLeadStatus}>
                        <input type="hidden" name="id" value={l.id} />
                        <input type="hidden" name="status" value={s} />
                        <button className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
                          {s === "CONTACTED" ? "💬 Baat hui" : s === "CONVERTED" ? "✅ Customer bana" : s === "DROPPED" ? "❌ Chhodo" : "↩︎ Naya"}
                        </button>
                      </form>
                    ))}
                  <details className="w-full">
                    <summary className="cursor-pointer text-xs text-muted-foreground">📝 Naam / note</summary>
                    <form action={saveLeadNote} className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input type="hidden" name="id" value={l.id} />
                      <Input name="name" defaultValue={l.name} placeholder="Naam" className="h-10 sm:w-40" />
                      <Input name="note" defaultValue={l.note} placeholder="Note" className="h-10" />
                      <Button type="submit" size="sm" className="h-10">Save</Button>
                    </form>
                  </details>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
