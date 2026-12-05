import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate, renewalMessage, serviceName, waLink } from "@/lib/stock";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const VIEWS = [
  { key: "recent", label: "Recent sales" },
  { key: "renew7", label: "⏰ 7 din me expiry" },
  { key: "renew30", label: "30 din me expiry" },
  { key: "pending", label: "⏳ Bheja nahi" },
];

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
          <p className="text-sm text-muted-foreground">Is mahine: <b>{agg._count}</b> sales · <b>₹{agg._sum.amountRupees ?? 0}</b></p>
        </div>
        <Button asChild><Link href="/admin/sell">+ Nayi sale</Link></Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {VIEWS.map((x) => (
          <Link key={x.key} href={`/admin/sales?v=${x.key}`} className={`rounded-full border px-3 py-1 text-sm ${x.key === v ? "border-primary bg-primary/10" : "border-border"}`}>{x.label}</Link>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">{sales.length} entries</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr><th className="py-2 pr-3">Customer</th><th className="pr-3">Service</th><th className="pr-3">₹</th><th className="pr-3">Sale</th><th className="pr-3">Expiry</th><th className="pr-3">Account</th><th className="pr-3">Status</th><th></th></tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id} className="border-t border-border/60">
                  <td className="py-2 pr-3">{s.customer.name || "—"} <span className="text-xs text-muted-foreground">+{s.customer.phone}</span></td>
                  <td className="pr-3">{serviceName(s.service)} · {s.plan} · {s.slotType}</td>
                  <td className="pr-3 tabular-nums">{s.amountRupees}</td>
                  <td className="pr-3 text-xs">{fmtDate(s.soldOn)}</td>
                  <td className="pr-3 text-xs">{fmtDate(s.expiresOn)}</td>
                  <td className="pr-3 font-mono text-xs">{s.account?.loginId ?? "—"}</td>
                  <td className="pr-3 text-xs">{s.status === "REPLACED" ? "🔁 Replaced" : s.deliveredAt ? "✅ Bheja" : "⏳ Baaki"}</td>
                  <td className="whitespace-nowrap text-xs">
                    <Link href={`/admin/sales/${s.id}`} className="underline">Kholo</Link>
                    {v.startsWith("renew") && (
                      <> · <a className="underline" target="_blank" rel="noreferrer" href={waLink(s.customer.phone, renewalMessage({ lang: s.customer.lang, name: s.customer.name, service: s.service, expiresOn: s.expiresOn }))}>💬 Renewal msg</a></>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
