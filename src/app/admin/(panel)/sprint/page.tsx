import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getKaam } from "@/lib/kaam";
import { DAILY_TARGET, DEC_GOAL, LAST_DEC, getChatSales, getPending, getPool, istDay } from "@/lib/sprint";
import { togglePending } from "./actions";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sprint · Admin", robots: { index: false } };

const DAY = 86400000;
const rs = (n: number) => "₹" + n.toLocaleString("en-IN");

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

function Stat({ label, value, sub, children }: { label: string; value: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {children}
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export default async function SprintPage() {
  const now = new Date();
  const today = istDay(now);
  const todayStart = new Date(`${today}T00:00:00+05:30`).getTime();
  const since7 = new Date(todayStart - 6 * DAY);
  const [kaam, sales, pool, pending, logs] = await Promise.all([
    getKaam(),
    getChatSales(),
    getPool(),
    getPending(),
    prisma.messageLog.findMany({ where: { createdAt: { gte: since7 } }, select: { phone: true, createdAt: true } }),
  ]);

  // Today: ready messages (open now, or ticked today), ticked, and opened in WhatsApp (logs).
  const todays = kaam.items.filter((i) => !i.done || (!i.auto && (i.changedAt ?? 0) >= todayStart));
  const planned = todays.length;
  const ticked = todays.filter((i) => i.done).length;
  const sentByDay = new Map<string, Set<string>>();
  for (const l of logs) {
    const d = istDay(l.createdAt);
    if (!sentByDay.has(d)) sentByDay.set(d, new Set());
    sentByDay.get(d)!.add(l.phone);
  }
  const sentToday = Math.max(ticked, sentByDay.get(today)?.size ?? 0);
  const batch = (w: string) => todays.filter((i) => (i.when ?? "now") === w);
  const batches = [
    { label: "🔥 Pehla", items: batch("now") },
    { label: "⏭️ Doosra", items: batch("next") },
    { label: "💸 Purane customer", items: batch("win") },
    { label: "🌅 Kal subah", items: batch("kal") },
  ].filter((b) => b.items.length > 0);

  // December so far (from the WhatsApp backup), against last December.
  const month = today.slice(0, 7);
  const monthDays = Object.entries(sales.days).filter(([d]) => d.startsWith(month));
  const mtd = monthDays.reduce((a, [, v]) => ({ n: a.n + v.n, rs: a.rs + v.rs }), { n: 0, rs: 0 });
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const daysLeft = daysInMonth - Number(today.slice(8)) + 1;
  const perDay = Math.max(0, Math.ceil((DEC_GOAL - mtd.rs) / Math.max(1, daysLeft)));
  const upto = sales.upto ? new Date(sales.upto).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "-";

  const last7 = Array.from({ length: 7 }, (_, n) => istDay(new Date(todayStart - n * DAY)));
  const poolLastYear = pool.items.filter((p) => p.ly).length;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold">🏃 Sprint: roz {DAILY_TARGET} message</h1>
        <p className="text-sm text-muted-foreground">
          Sale ke number WhatsApp backup se hai ({upto} tak). Naya backup lo to update hoga.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Aaj plan kiye" value={`${planned} / ${DAILY_TARGET}`} sub={batches.map((b) => `${b.label} ${b.items.length}`).join(" · ")}>
          <Bar value={planned} max={DAILY_TARGET} color="bg-sky-500" />
        </Stat>
        <Stat label="Aaj bheje (✓ ya Bhejo dabaya)" value={`${sentToday} / ${planned || DAILY_TARGET}`} sub={`${ticked} par ✓ laga hai`}>
          <Bar value={sentToday} max={planned || DAILY_TARGET} color="bg-emerald-500" />
        </Stat>
        <Stat label="December ki sale" value={rs(mtd.rs)} sub={`${mtd.n} sale · Goal ${rs(DEC_GOAL)} (pichhla Dec ${rs(LAST_DEC.rs)}, ${LAST_DEC.n} sale)`}>
          <Bar value={mtd.rs} max={DEC_GOAL} color="bg-amber-500" />
        </Stat>
      </section>

      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
        Goal tak pahunchne ke liye baaki {daysLeft} din me roz <b>{rs(perDay)}</b> chahiye, yaani lagbhag{" "}
        <b>{Math.max(1, Math.round(perDay / 480))} sale/din</b> (ek sale avg ₹480).
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Pichhle 7 din</h2>
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr><th className="p-2.5">Din</th><th className="p-2.5">Bheje</th><th className="p-2.5">Sale</th><th className="p-2.5">₹</th></tr>
            </thead>
            <tbody>
              {last7.map((d) => {
                const s = sales.days[d];
                return (
                  <tr key={d} className="border-t border-border">
                    <td className="p-2.5">{new Date(d + "T12:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" })}</td>
                    <td className="p-2.5">{sentByDay.get(d)?.size ?? 0}</td>
                    <td className="p-2.5">{s?.n ?? 0}</td>
                    <td className="p-2.5">{s ? rs(s.rs) : "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">Aaj ki sale agle backup ke baad dikhegi.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Purane customer (discount ke saath wapas lana)</h2>
        <div className="rounded-2xl border border-border bg-card p-4 text-sm">
          <p><b>{pool.items.length}</b> purane customer abhi kuch nahi le rahe. Inme <b>{poolLastYear}</b> ne pichhle saal Nov–Jan me liya tha (December me inko pehle).</p>
          <p className="mt-1 text-muted-foreground">Roz inme se 15 ko message Home par &quot;💸 Purane customer&quot; me aayega. Discount thoda hi: Netflix 1 saal ₹1100, Sony LIV/Zee5 ₹449, dono ₹888, Hotstar ₹449.</p>
        </div>
      </section>

      {pending.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">📌 Pending bade kaam</h2>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card">
            {pending.map((t) => (
              <form key={t.id} action={togglePending} className="flex items-start gap-3 p-3">
                <input type="hidden" name="id" value={t.id} />
                <button type="submit" className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs", t.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-border")} aria-label="Ho gaya">
                  {t.done ? "✓" : ""}
                </button>
                <span className={cn("text-sm", t.done && "text-muted-foreground line-through")}>{t.text}</span>
              </form>
            ))}
          </div>
        </section>
      )}

      <Link href="/admin" className="inline-block text-sm underline">← Home par aaj ke message</Link>
    </div>
  );
}
