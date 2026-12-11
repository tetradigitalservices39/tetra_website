import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Message logs · Admin", robots: { index: false } };

const DAY = 86400000;
const PAGE = 100;

const KIND: Record<string, { label: string; color: string }> = {
  leads: { label: "Lead (purani chat)", color: "bg-sky-500" },
  "new-lead": { label: "Naya number", color: "bg-rose-500" },
  followup: { label: "Follow-up", color: "bg-indigo-500" },
  renew: { label: "Renewal", color: "bg-amber-500" },
  expired: { label: "Expire hua", color: "bg-orange-600" },
  winback: { label: "Purana customer", color: "bg-purple-500" },
  delivery: { label: "Delivery", color: "bg-emerald-500" },
  "lead-manual": { label: "Lead (Leads page se)", color: "bg-cyan-600" },
  "renew-manual": { label: "Renewal (Sales/Home se)", color: "bg-yellow-600" },
  sale: { label: "Sale", color: "bg-teal-600" },
  kaam: { label: "Aaj ke kaam", color: "bg-fuchsia-600" },
  group: { label: "Group invite", color: "bg-emerald-600" },
};
const kindLabel = (k: string) => KIND[k]?.label ?? k;

/** Calendar day in India time, e.g. "2026-12-06". */
function istDay(d: Date) {
  return new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
}

function fmtTime(d: Date) {
  return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export default async function LogsPage({ searchParams }: { searchParams: { kind?: string; page?: string } }) {
  const now = new Date();
  const todayStart = new Date(`${istDay(now)}T00:00:00+05:30`);
  const since14 = new Date(todayStart.getTime() - 13 * DAY);
  const kind = searchParams.kind && KIND[searchParams.kind] ? searchParams.kind : "";
  const page = Math.max(0, Number(searchParams.page) || 0);

  const [today, week, month, total, byKind, last14, recent, filtered] = await Promise.all([
    prisma.messageLog.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.messageLog.count({ where: { createdAt: { gte: new Date(todayStart.getTime() - 6 * DAY) } } }),
    prisma.messageLog.count({ where: { createdAt: { gte: new Date(todayStart.getTime() - 29 * DAY) } } }),
    prisma.messageLog.count(),
    prisma.messageLog.groupBy({ by: ["kind"], _count: { _all: true } }),
    prisma.messageLog.findMany({ where: { createdAt: { gte: since14 } }, select: { createdAt: true } }),
    prisma.messageLog.findMany({
      where: kind ? { kind } : {},
      orderBy: { createdAt: "desc" },
      skip: page * PAGE,
      take: PAGE,
    }),
    prisma.messageLog.count({ where: kind ? { kind } : {} }),
  ]);

  // Names for the recent list: customers by full phone, leads by 10-digit phone.
  const phones = [...new Set(recent.map((r) => r.phone))];
  const [customers, leads] = await Promise.all([
    prisma.customer.findMany({ where: { phone: { in: phones } }, select: { phone: true, name: true } }),
    prisma.lead.findMany({ where: { phone: { in: phones.map((p) => p.replace(/^91/, "")) } }, select: { phone: true, status: true } }),
  ]);
  const custName = new Map(customers.map((c) => [c.phone, c.name || "Customer"]));
  const leadStatus = new Map(leads.map((l) => [l.phone, l.status]));

  const days = Array.from({ length: 14 }, (_, i) => istDay(new Date(since14.getTime() + i * DAY)));
  const perDay = new Map(days.map((d) => [d, 0]));
  for (const r of last14) perDay.set(istDay(r.createdAt), (perDay.get(istDay(r.createdAt)) ?? 0) + 1);
  const max = Math.max(1, ...perDay.values());
  const kinds = byKind.map((k) => ({ kind: k.kind, n: k._count._all })).sort((a, b) => b.n - a.n);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">📊 Message logs</h1>
        <p className="text-sm text-muted-foreground">
          Admin panel se jitni baar WhatsApp chat kholi gayi (message aapne khud Send kiya). Isse pata chalta hai roz kitne message gaye.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Aaj", today],
          ["Pichhle 7 din", week],
          ["Pichhle 30 din", month],
          ["Total", total],
        ].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">{l}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <p className="mb-3 text-sm font-semibold">Roz ke message (14 din)</p>
        <div className="flex h-40 items-end gap-1 sm:gap-2">
          {days.map((d) => {
            const n = perDay.get(d) ?? 0;
            return (
              <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] tabular-nums text-muted-foreground">{n || ""}</span>
                <div
                  className={cn("w-full rounded-t-md", d === istDay(now) ? "bg-[#25D366]" : "bg-brand-500/60")}
                  style={{ height: `${Math.max(n ? 4 : 1, (n / max) * 100)}%` }}
                  title={`${d}: ${n}`}
                />
                <span className="text-[9px] tabular-nums text-muted-foreground sm:text-[10px]">{Number(d.slice(8))}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <p className="mb-3 text-sm font-semibold">Kis list se kitne</p>
        {kinds.length === 0 ? (
          <p className="text-sm text-muted-foreground">Abhi koi message nahi. &quot;Bhejo&quot; page se shuru karo.</p>
        ) : (
          <ul className="space-y-2">
            {kinds.map((k) => (
              <li key={k.kind}>
                <div className="flex justify-between text-sm">
                  <span>{kindLabel(k.kind)}</span>
                  <span className="tabular-nums text-muted-foreground">{k.n}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <div className={cn("h-full rounded-full", KIND[k.kind]?.color ?? "bg-foreground/50")} style={{ width: `${(k.n / kinds[0].n) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">Sabse naye</p>
          <div className="flex flex-wrap gap-1.5">
            {["", ...Object.keys(KIND)].map((k) => (
              <Link
                key={k || "all"}
                href={k ? `/admin/logs?kind=${k}` : "/admin/logs"}
                className={cn(
                  "rounded-lg border px-2 py-0.5 text-xs",
                  k === kind ? "border-transparent bg-foreground text-background" : "border-border text-muted-foreground"
                )}
              >
                {k ? kindLabel(k) : "Sab"}
              </Link>
            ))}
          </div>
        </div>
        <ul className="divide-y divide-border text-sm">
          {recent.map((r) => {
            const lead = leadStatus.get(r.phone.replace(/^91/, ""));
            return (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="font-mono tabular-nums">+{r.phone.replace(/^91/, "91 ")}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {kindLabel(r.kind)}
                    {custName.has(r.phone) ? ` · ${custName.get(r.phone)}` : lead === "CONVERTED" ? " · ab customer ✅" : ""}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{fmtTime(r.createdAt)}</span>
              </li>
            );
          })}
          {recent.length === 0 && <li className="py-6 text-center text-muted-foreground">Kuch nahi mila.</li>}
        </ul>
        {filtered > PAGE && (
          <div className="mt-3 flex justify-between text-sm">
            {page > 0 ? <Link href={`/admin/logs?${kind ? `kind=${kind}&` : ""}page=${page - 1}`} className="underline">← Naye</Link> : <span />}
            {(page + 1) * PAGE < filtered ? <Link href={`/admin/logs?${kind ? `kind=${kind}&` : ""}page=${page + 1}`} className="underline">Purane →</Link> : <span />}
          </div>
        )}
      </section>
    </div>
  );
}
