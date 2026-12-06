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
        <Button asChild className="hidden md:inline-flex">
          <Link href="/admin/sell">+ Nayi sale</Link>
        </Button>
      </div>
      {searchParams.msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-800 dark:text-emerald-200">{searchParams.msg}</div>
      )}

      <div className="-mx-6 flex gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {summary.map((s) => (
          <Link
            key={s.key}
            href={`/admin/stock?s=${s.key}`}
            className={`min-w-[150px] shrink-0 rounded-2xl border bg-card p-4 text-sm shadow-sm transition ${s.key === svc ? "border-brand-500 ring-2 ring-brand-500/20" : "border-border hover:bg-muted/40"}`}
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

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold">{serviceName(svc)} – {list.length} accounts</h2>
        {list.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Abhi koi account nahi. Neeche se add karo ya sheet se paste karo.
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((a, i) => {
            const u = usage(a);
            const tone =
              a.status !== "ACTIVE" ? "bg-muted text-muted-foreground"
              : u.tvFree + u.mobileFree === 0 ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
            return (
              <div key={a.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">#{i + 1}</p>
                    <p className="break-all font-mono text-sm font-medium">{a.loginId}</p>
                    {a.note && <p className="text-xs text-muted-foreground">📝 {a.note}</p>}
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{STATUS_LABEL[a.status] ?? a.status}</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <Mini label="📺 TV" value={u.full ? "FULL" : `${u.tvUsed}/${a.tvSlots}`} />
                  <Mini label="📱 Mobile" value={u.full ? "FULL" : `${u.mobileUsed}/${a.mobileSlots}`} />
                  <Mini label="Valid till" value={fmtDate(a.validTill)} />
                </div>
                <details className="mt-3 border-t border-border pt-2">
                  <summary className="cursor-pointer text-sm font-medium text-brand-200">Badlo</summary>
                  <form action={updateSlots} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={a.id} />
                    <div className="grid grid-cols-4 gap-2">
                      {([["tvSlots", "TV slots"], ["mobileSlots", "Mob slots"], ["legacyTvUsed", "TV bhara"], ["legacyMobileUsed", "Mob bhara"]] as const).map(([f, l]) => (
                        <label key={f} className="text-[11px] text-muted-foreground">
                          {l}
                          <input name={f} defaultValue={a[f]} type="number" min={0} max={20} inputMode="numeric" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-2 text-base text-foreground" />
                        </label>
                      ))}
                    </div>
                    <Button type="submit" size="sm" variant="outline" className="w-full">Slots save karo</Button>
                  </form>
                  <form action={setAccountStatus} className="mt-2 flex gap-2">
                    <input type="hidden" name="id" value={a.id} />
                    <select name="status" defaultValue={a.status} className="h-10 flex-1 rounded-lg border border-border bg-background px-2 text-sm">
                      {Object.entries(STATUS_LABEL).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                    <Button type="submit" size="sm" variant="outline" className="h-10">Status save</Button>
                  </form>
                </details>
              </div>
            );
          })}
        </div>
      </section>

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
              <Button type="submit" className="h-11 w-full">Import karo</Button>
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
              <Button type="submit" className="h-11 w-full">Add karo</Button>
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
      <select id="service" name="service" defaultValue={defaultValue} className="h-11 w-full rounded-xl border border-border bg-card px-3 text-base sm:text-sm">
        {SERVICES.map((s) => (
          <option key={s.key} value={s.key}>{s.name}</option>
        ))}
      </select>
    </div>
  );
}

function SlotFields() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <F name="tvSlots" label="TV slots" type="number" defaultValue="3" />
      <F name="mobileSlots" label="Mobile slots" type="number" defaultValue="3" />
      <div className="col-span-2 sm:col-span-1"><F name="validTill" label="Account valid till" type="date" /></div>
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

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 px-2 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}
