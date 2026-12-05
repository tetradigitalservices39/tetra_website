import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SERVICES, fmtDate, serviceName, usage } from "@/lib/stock";
import { addAccount, bulkImport, setAccountStatus, updateSlots } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Chalu",
  LOCKED: "Locked",
  PERSONAL_SOLD: "Personal sold",
  DISABLED: "Band",
};

export default async function StockPage({ searchParams }: { searchParams: { s?: string; msg?: string } }) {
  const svc = searchParams.s ?? "prime";
  const all = await prisma.stockAccount.findMany({
    include: { sales: { select: { slotType: true, status: true, expiresOn: true } } },
    orderBy: { createdAt: "asc" },
  });
  const summary = SERVICES.map((s) => {
    const acc = all.filter((a) => a.service === s.key);
    const active = acc.filter((a) => a.status === "ACTIVE");
    const u = active.map((a) => usage(a));
    return {
      ...s,
      total: acc.length,
      active: active.length,
      tvFree: u.reduce((t, x) => t + x.tvFree, 0),
      mobileFree: u.reduce((t, x) => t + x.mobileFree, 0),
      empty: u.filter((x) => x.untouched).length,
    };
  }).filter((s) => s.total > 0 || s.key === svc);
  const list = all.filter((a) => a.service === svc);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">📦 Stock</h1>
          <p className="text-sm text-muted-foreground">Har account me kitne TV / Mobile slot khaali hain. Sale karte hi apne aap update hota hai.</p>
        </div>
        <Button asChild>
          <Link href="/admin/sell">+ Nayi sale</Link>
        </Button>
      </div>
      {searchParams.msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{searchParams.msg}</div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {summary.map((s) => (
          <Link
            key={s.key}
            href={`/admin/stock?s=${s.key}`}
            className={`rounded-2xl border p-4 text-sm transition ${s.key === svc ? "border-primary bg-primary/10" : "border-border hover:bg-muted/40"}`}
          >
            <div className="font-semibold">{s.name}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">{s.active}</div>
            <div className="text-xs text-muted-foreground">chalu accounts</div>
            <div className="mt-2 text-xs">
              📺 TV khaali: <b>{s.tvFree}</b> · 📱 Mobile: <b>{s.mobileFree}</b>
            </div>
            <div className="text-xs text-muted-foreground">Bilkul khaali: {s.empty}</div>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{serviceName(svc)} – {list.length} accounts</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">#</th>
                <th className="pr-3">ID</th>
                <th className="pr-3">Note</th>
                <th className="pr-3">Status</th>
                <th className="pr-3">📺 TV</th>
                <th className="pr-3">📱 Mobile</th>
                <th className="pr-3">Valid till</th>
                <th className="pr-3">Slots badlo (TV / Mob / TV bhara / Mob bhara)</th>
                <th>Status badlo</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a, i) => {
                const u = usage(a);
                return (
                  <tr key={a.id} className="border-t border-border/60 align-middle">
                    <td className="py-2 pr-3 text-muted-foreground">{i + 1}</td>
                    <td className="pr-3 font-mono text-xs">{a.loginId}</td>
                    <td className="pr-3 text-xs">{a.note}</td>
                    <td className="pr-3 text-xs">{STATUS_LABEL[a.status] ?? a.status}</td>
                    <td className="pr-3 tabular-nums">{u.full ? "FULL" : `${u.tvUsed}/${a.tvSlots}`}</td>
                    <td className="pr-3 tabular-nums">{u.full ? "FULL" : `${u.mobileUsed}/${a.mobileSlots}`}</td>
                    <td className="pr-3 text-xs">{fmtDate(a.validTill)}</td>
                    <td className="pr-3">
                      <form action={updateSlots} className="flex gap-1">
                        <input type="hidden" name="id" value={a.id} />
                        {(["tvSlots", "mobileSlots", "legacyTvUsed", "legacyMobileUsed"] as const).map((f) => (
                          <input key={f} name={f} defaultValue={a[f]} type="number" min={0} max={20} className="w-11 rounded border border-border bg-background px-1 text-xs" />
                        ))}
                        <button className="rounded border border-border px-2 text-xs">✓</button>
                      </form>
                    </td>
                    <td>
                      <form action={setAccountStatus} className="flex gap-1">
                        <input type="hidden" name="id" value={a.id} />
                        <select name="status" defaultValue={a.status} className="rounded border border-border bg-background px-1 text-xs">
                          {Object.entries(STATUS_LABEL).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                        <button className="rounded border border-border px-2 text-xs">✓</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-muted-foreground">Abhi koi account nahi. Neeche se add karo ya sheet se paste karo.</td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">📋 Google Sheet se paste karo (bulk)</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={bulkImport} className="space-y-3">
              <ServiceSelect defaultValue={svc} />
              <div className="space-y-1.5">
                <Label htmlFor="rows">Sheet ki rows (columns: ID | Pass | Note | TV bhara | Mobile bhara)</Label>
                <Textarea id="rows" name="rows" required className="min-h-[160px] font-mono text-xs" placeholder={"Sheet me Prime wale 5 columns (ID se Mobile tak) select karo → Copy → yahan Paste"} />
              </div>
              <SlotFields />
              <p className="text-xs text-muted-foreground">Note me &quot;Locked&quot; likha ho toh Locked, &quot;Personal Sold&quot; ho toh Personal sold mark hoga. Jo ID pehle se hai woh skip hogi.</p>
              <Button type="submit" className="w-full">Import karo</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">➕ Ek account add karo</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addAccount} className="space-y-3">
              <ServiceSelect defaultValue={svc} />
              <F name="loginId" label="ID / Email" required />
              <F name="password" label="Password" />
              <F name="note" label="Note" />
              <SlotFields />
              <div className="grid grid-cols-2 gap-3">
                <F name="costRupees" label="Kharida ₹" type="number" />
                <F name="supplier" label="Seller ka naam" />
              </div>
              <Button type="submit" className="w-full">Add karo</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ServiceSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="service">Service</Label>
      <select id="service" name="service" defaultValue={defaultValue} className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm">
        {SERVICES.map((s) => (
          <option key={s.key} value={s.key}>{s.name}</option>
        ))}
      </select>
    </div>
  );
}

function SlotFields() {
  return (
    <div className="grid grid-cols-3 gap-3">
      <F name="tvSlots" label="TV slots" type="number" defaultValue="3" />
      <F name="mobileSlots" label="Mobile slots" type="number" defaultValue="3" />
      <F name="validTill" label="Account valid till" type="date" />
    </div>
  );
}

function F({ name, label, type = "text", required, defaultValue }: { name: string; label: string; type?: string; required?: boolean; defaultValue?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} defaultValue={defaultValue} />
    </div>
  );
}
