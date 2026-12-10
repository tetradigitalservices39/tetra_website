import Link from "next/link";
import { Check, MessageCircle, RotateCcw, WifiOff } from "lucide-react";
import { getKaam, type KaamItem, type KaamType } from "@/lib/kaam";
import { waLink } from "@/lib/stock";
import { toggleKaam } from "./actions";
import { Button } from "@/components/ui/button";
import { WaLink } from "@/components/admin/WaLink";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const GROUPS: { type: KaamType; title: string; hint: string; chip: string }[] = [
  { type: "replace", title: "🔧 Replacement / band ho gaya", hint: "Purane customer jinka account band hua ya login chahiye", chip: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
  { type: "buy", title: "🛒 Naya lena hai", hint: "Jinhone price poocha ya order karna chahte hai", chip: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  { type: "lead", title: "🎯 Aaj ke leads", hint: "Purani chats me price/plan poocha tha par liya nahi. Roz thode thode bhejo", chip: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { type: "win", title: "💸 Purane customer (thoda discount)", hint: "Plan khatam ho gaya ya hone wala hai. Regular customer wala rate", chip: "bg-teal-500/15 text-teal-700 dark:text-teal-300" },
  { type: "reply", title: "💬 Reply baaki", hint: "Message aaya par jawab nahi gaya", chip: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
];

function fmtPhone(p: string) {
  return p.startsWith("91") && p.length === 12 ? `+91 ${p.slice(2, 7)} ${p.slice(7)}` : `+${p}`;
}

function Card({ item, chip }: { item: KaamItem; chip: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-4 shadow-sm", item.done && "opacity-50")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-base font-semibold tabular-nums">{fmtPhone(item.phone)}</p>
          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
            <span className={cn("rounded-full px-2 py-0.5 font-semibold", chip)}>{item.service}</span>
            <span className="rounded-full bg-muted px-2 py-0.5">Last msg {item.last}</span>
            {item.when === "kal" && !item.done && <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-semibold text-sky-700 dark:text-sky-300">🌅 Kal subah</span>}
            {item.when === "next" && !item.done && <span className="rounded-full bg-violet-500/15 px-2 py-0.5 font-semibold text-violet-700 dark:text-violet-300">⏭️ Doosra batch</span>}
            {item.when === "win" && !item.done && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">💸 Purane customer</span>}
          </div>
        </div>
        {!item.done && (
          <Button asChild variant="whatsapp" size="sm" className="h-10 shrink-0 px-3">
            <WaLink kind="kaam" phone={item.phone} refId={item.id} href={waLink(item.phone, item.msg)}>
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </WaLink>
          </Button>
        )}
      </div>
      <p className="mt-2 text-sm">
        <span className="text-muted-foreground">Unhone kaha:</span> {item.issue}
      </p>
      <p className="mt-2 whitespace-pre-line rounded-xl bg-muted/60 p-3 text-sm">{item.msg}</p>
      <form action={toggleKaam} className="mt-3 flex justify-end border-t border-border pt-3">
        <input type="hidden" name="id" value={item.id} />
        <Button type="submit" variant="outline" size="sm">
          {item.done ? (
            <>
              <RotateCcw className="h-4 w-4" /> Wapas list me
            </>
          ) : (
            <>
              <Check className="h-4 w-4" /> Ho gaya
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export default async function KaamPage() {
  const { made, items } = await getKaam();
  const left = items.filter((i) => !i.done).length;

  return (
    <div className="space-y-6">
      <Link href="/admin/offline" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 text-sm">
        <WifiOff className="h-5 w-5 shrink-0" />
        <span>
          <b>Bina internet ke chalana hai?</b> Offline page kholo, list phone par save ho jayegi →
        </span>
      </Link>
      <div>
        <h1 className="font-display text-2xl font-bold">📋 Aaj ke kaam</h1>
        <p className="text-sm text-muted-foreground">
          WhatsApp chats se bani list{made && <> ({made})</>}. WhatsApp button se tayyar message khulega, Send aap dabao. Kaam ho jaye to &quot;Ho gaya&quot; dabao. Baaki: <b>{left}</b> / {items.length}
        </p>
      </div>

      {items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">Abhi koi kaam nahi.</div>
      )}

      {GROUPS.map((g) => {
        const list = items.filter((i) => i.type === g.type).sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)));
        if (list.length === 0) return null;
        return (
          <section key={g.type} className="space-y-3">
            <div>
              <h2 className="text-lg font-semibold">
                {g.title} <span className="text-sm font-normal text-muted-foreground">{list.filter((i) => !i.done).length} baaki</span>
              </h2>
              <p className="text-xs text-muted-foreground">{g.hint}</p>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {list.map((item) => (
                <Card key={item.id} item={item} chip={g.chip} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
