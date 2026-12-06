import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/stock-crypto";
import { deliveryMessage, fmtDate, planLabel } from "@/lib/stock";
import { markDelivered, replaceSale } from "../../stock/actions";
import { DeliveryBox } from "@/components/admin/DeliveryBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function SalePage({ params, searchParams }: { params: { id: string }; searchParams: { err?: string } }) {
  const sale = await prisma.sale.findUnique({ where: { id: params.id }, include: { customer: true, account: true } });
  if (!sale) notFound();
  const acc = sale.account;
  const msg = acc
    ? deliveryMessage({
        lang: sale.customer.lang,
        name: sale.customer.name,
        service: sale.service,
        plan: sale.plan,
        slotType: sale.slotType,
        loginId: acc.loginId,
        password: decryptSecret(acc.passwordEnc),
        note: acc.note,
        expiresOn: sale.expiresOn,
      })
    : "";
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">📦 Delivery</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/sell">+ Agli sale</Link>
        </Button>
      </div>
      {searchParams.err && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-200">{searchParams.err}</div>}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {sale.customer.name || "Customer"} · +{sale.customer.phone}
            <span className="mt-1 block text-sm font-normal text-muted-foreground">
              {planLabel(sale.service, sale.plan)} ({sale.slotType === "FULL" ? "Personal" : sale.slotType})
            </span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            ₹{sale.amountRupees} · Sale {fmtDate(sale.soldOn)} · Expiry <b>{fmtDate(sale.expiresOn)}</b> · Account: <span className="font-mono">{acc?.loginId ?? "—"}</span> ·{" "}
            {sale.status === "REPLACED" ? "🔁 Replace ho chuka" : sale.deliveredAt ? `✅ Bheja ${fmtDate(sale.deliveredAt)}` : "⏳ Abhi bheja nahi"}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {acc ? <DeliveryBox phone={sale.customer.phone} initial={msg} refId={sale.id} /> : <p>Is sale ka account hata diya gaya hai.</p>}
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:flex-wrap sm:items-center">
            {!sale.deliveredAt && sale.status === "ACTIVE" && (
              <form action={markDelivered}>
                <input type="hidden" name="id" value={sale.id} />
                <Button type="submit" variant="secondary" className="h-11 w-full sm:w-auto">✅ Bhej diya – mark karo</Button>
              </form>
            )}
            {sale.status === "ACTIVE" && (
              <form action={replaceSale} className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
                <input type="hidden" name="id" value={sale.id} />
                <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="lockOld" defaultChecked className="h-4 w-4" /> purana account Locked karo</label>
                <Button type="submit" variant="outline" className="h-11">🔁 Replacement do</Button>
              </form>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
