import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate, planLabel, renewalMessage, waLink } from "@/lib/stock";
import { Button } from "@/components/ui/button";
import { WaLink } from "@/components/admin/WaLink";

export const dynamic = "force-dynamic";

const VIEWS = [
  { key: "recent", label: "Recent sales" },
  { key: "renew7", label: "⏰ 7 din me expiry" },
  { key: "renew30", label: "30 din me expiry" },
  { key: "pending", label: "⏳ Bheja nahi" },
];

type Row = { status: string; deliveredAt: Date | null; service: string; expiresOn: Date; customer: { phone: string; lang: string; name: string } };
const statusLabel = (s: Row) => (s.status === "REPLACED" ? "🔁 Replaced" : s.status === "CANCELLED" ? "Cancel" : s.deliveredAt ? "✅ Bheja" : "⏳ Bhejna baaki");
const renewHref = (s: Row) =>
  waLink(s.customer.phone, renewalMessage({ lang: s.customer.lang, name: s.customer.name, service: s.service, expiresOn: s.expiresOn }));

export default async function SalesPage({ searchParams }: { searchParams: { v?: string } }) {
  const v = searchParams.v ?? "recent";
  const now = new Date();
  const inDays = (d: number) => new Date(now.getTime() + d * 86400000);
  const where =
    v === "renew7" ? { status: "ACTIVE", expiresOn: { gte: now, lte: inDays(7) } }
    : v === "renew30" ? { status: "ACTIVE", expiresOn: { gte: now, lte: inDays(30) } }
    : v === "pending" ? { status: "ACTIVE", deliveredAt: null }
    : {};
  const sales = await prisma.sale.findMany({
    where,
    include: { customer: true, account: { select: { loginId: true } } },
    orderBy: v.startsWith("renew") ? { expiresOn: "asc" } : { createdAt: "desc" },
    take: 300,
  });
  const month = new Date(now.getFullYear(), now.getMonth(), 1);
  const agg = await prisma.sale.aggregate({ where: { soldOn: { gte: month }, status: { not: "CANCELLED" }, amountRupees: { gt: 0 } }, _sum: { amountRupees: true }, _count: true });
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">🧾 Sales</h1>
          <p className="text-sm text-muted-foreground">Is mahine: <b>{agg._count}</b> sales · <b>₹{agg._sum.amountRupees ?? 0}</b> · Is list me {sales.length}</p>
        </div>
        <Button asChild className="hidden md:inline-flex"><Link href="/admin/sell">+ Nayi sale</Link></Button>
      </div>
      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {VIEWS.map((x) => (
          <Link key={x.key} href={`/admin/sales?v=${x.key}`} className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium ${x.key === v ? "border-transparent bg-foreground text-background" : "border-border bg-card"}`}>{x.label}</Link>
        ))}
      </div>
      {sales.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">Is list me kuch nahi.</div>
      )}

      {/* phones: cards */}
      <div className="space-y-3 md:hidden">
        {sales.map((s) => (
          <div key={s.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{s.customer.name || `+${s.customer.phone}`}</p>
                <p className="text-xs text-muted-foreground">{s.customer.name ? `+${s.customer.phone}` : ""}</p>
              </div>
              <p className="font-display text-lg font-bold tabular-nums">₹{s.amountRupees}</p>
            </div>
            <p className="mt-1 text-sm">{planLabel(s.service, s.plan)} · {s.slotType === "FULL" ? "Personal" : s.slotType}</p>
            <p className="text-xs text-muted-foreground">
              {fmtDate(s.soldOn)} → <b className={s.expiresOn < now ? "text-red-600" : "text-foreground"}>{fmtDate(s.expiresOn)}</b> · <span className="font-mono">{s.account?.loginId ?? "—"}</span>
            </p>
            <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
              <span className="flex-1 text-xs">{statusLabel(s)}</span>
              {v.startsWith("renew") && (
                <Button asChild variant="whatsapp" size="sm" className="h-9">
                  <WaLink kind="renew-manual" phone={s.customer.phone} refId={s.id} href={renewHref(s)}>💬 Renewal</WaLink>
                </Button>
              )}
              <Button asChild variant="outline" size="sm" className="h-9">
                <Link href={`/admin/sales/${s.id}`}>Kholo</Link>
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* desktop: table */}
      {sales.length > 0 && (
        <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card shadow-sm md:block">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr><th className="px-4 py-3">Customer</th><th className="pr-3">Service</th><th className="pr-3">₹</th><th className="pr-3">Sale</th><th className="pr-3">Expiry</th><th className="pr-3">Account</th><th className="pr-3">Status</th><th className="pr-4"></th></tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id} className="border-t border-border/60">
                  <td className="px-4 py-3">{s.customer.name || "—"} <span className="block text-xs text-muted-foreground">+{s.customer.phone}</span></td>
                  <td className="pr-3">{planLabel(s.service, s.plan)} · {s.slotType === "FULL" ? "Personal" : s.slotType}</td>
                  <td className="pr-3 font-semibold tabular-nums">{s.amountRupees}</td>
                  <td className="pr-3 text-xs">{fmtDate(s.soldOn)}</td>
                  <td className={`pr-3 text-xs ${s.expiresOn < now ? "text-red-600" : ""}`}>{fmtDate(s.expiresOn)}</td>
                  <td className="pr-3 font-mono text-xs">{s.account?.loginId ?? "—"}</td>
                  <td className="pr-3 text-xs">{statusLabel(s)}</td>
                  <td className="whitespace-nowrap pr-4 text-right text-xs">
                    {v.startsWith("renew") && (
                      <WaLink className="mr-3 font-medium text-emerald-700 underline" kind="renew-manual" phone={s.customer.phone} refId={s.id} href={renewHref(s)}>💬 Renewal msg</WaLink>
                    )}
                    <Link href={`/admin/sales/${s.id}`} className="font-medium underline">Kholo</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
