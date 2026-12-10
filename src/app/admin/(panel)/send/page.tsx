import Link from "next/link";
import { ScrollText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { getSafety } from "@/lib/wa-safety";
import { CHAT_SOURCES, TAKE, leadWhere, loadLeads, loadSales, loadWinback } from "@/lib/send-queue";
import { Button } from "@/components/ui/button";
import { pauseLeads, resumeLeads } from "./actions";
import { SendQueue } from "./SendQueue";
import type { QueueKind } from "./types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Message bhejo · Admin", robots: { index: false } };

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
