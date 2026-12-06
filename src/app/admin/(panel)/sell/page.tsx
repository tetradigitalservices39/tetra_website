import { createSale } from "../stock/actions";
import { SERVICES } from "@/lib/stock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const PLANS = [
  { label: "1 Year", months: 12 },
  { label: "6 Months", months: 6 },
  { label: "3 Months", months: 3 },
  { label: "1 Month", months: 1 },
];

export default function SellPage({ searchParams }: { searchParams: { err?: string } }) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">🧾 Nayi sale</h1>
        <p className="text-sm text-muted-foreground">Payment aane ke baad bharo. System stock se khaali slot wala account apne aap chunega aur delivery message bana dega.</p>
      </div>
      {searchParams.err && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-200">{searchParams.err}</div>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Customer + plan</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSale} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <F name="phone" label="WhatsApp number" required placeholder="98765 43210" inputMode="tel" />
              <F name="name" label="Naam (optional)" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Sel name="service" label="Service" options={SERVICES.map((s) => [s.key, s.name])} />
              <Sel name="slotType" label="Device / slot" options={[["TV", "📺 TV"], ["MOBILE", "📱 Mobile"], ["FULL", "👤 Personal (poora account)"]]} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-1">
                <F name="plan" label="Plan ka naam" required defaultValue="1 Year" />
              </div>
              <Sel name="months" label="Validity" options={PLANS.map((p) => [String(p.months), p.label])} />
              <F name="amountRupees" label="Amount ₹" type="number" required inputMode="numeric" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <F name="soldOn" label="Sale date" type="date" defaultValue={today} />
              <Sel name="lang" label="Message language" options={[["H", "Hinglish"], ["E", "English"]]} />
            </div>
            <Button type="submit" size="lg" className="h-12 w-full text-base">Account chuno + message banao →</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function F({ name, label, type = "text", required, defaultValue, placeholder, inputMode }: { name: string; label: string; type?: string; required?: boolean; defaultValue?: string; placeholder?: string; inputMode?: "tel" | "numeric" }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} defaultValue={defaultValue} placeholder={placeholder} inputMode={inputMode} className="h-11 text-base sm:text-sm" />
    </div>
  );
}

function Sel({ name, label, options }: { name: string; label: string; options: string[][] }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <select id={name} name={name} className="h-11 w-full rounded-xl border border-border bg-card px-3 text-base sm:text-sm">
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  );
}
