"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { MessageCircle, SkipForward, Undo2, UserX, PartyPopper, Pencil, Timer, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { dropLead, markOpened } from "./actions";
import { PLACEHOLDERS, fillTemplate, pickTemplate, type QueueItem, type QueueKind } from "./types";
import type { SafetyState } from "@/lib/wa-safety";
import { openWhatsAppOnClick } from "@/lib/wa-open";

function fmtWait(sec: number) {
  return sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : `${sec}s`;
}

function fmtUntil(ms: number) {
  return new Date(ms).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function waUrl(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function SendQueue({ kind, items, safety }: { kind: QueueKind; items: QueueItem[]; safety: SafetyState }) {
  const tplKey = `tetra-tpl-${kind}`;
  const [custom, setCustom] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [done, setDone] = useState<string[]>([]); // opened in this sitting, newest last
  const [skipped, setSkipped] = useState<string[]>([]);
  const [used, setUsed] = useState(safety.used);
  const [lastAt, setLastAt] = useState(safety.lastAt);
  const [now, setNow] = useState(() => Date.now());
  const [, startTransition] = useTransition();

  useEffect(() => {
    setCustom(localStorage.getItem(tplKey));
  }, [tplKey]);

  // Tick every second for the wait timer.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);


  // The server drops opened items on refresh; `done` keeps the queue stable until then.
  const queue = useMemo(() => items.filter((i) => !done.includes(i.id) && !skipped.includes(i.id)), [items, done, skipped]);
  const current = queue[0];
  // Timer, daily limit and pause only for new numbers; old chats open freely.
  const isNew = Boolean(current?.isNew);
  const paused = isNew && safety.pausedUntil > now;
  const limitHit = isNew && used >= safety.limit;
  const wait = isNew ? Math.max(0, Math.ceil((lastAt + safety.gapSeconds * 1000 - now) / 1000)) : 0;
  const blocked = paused || limitHit || wait > 0;
  const message = (i: QueueItem) => fillTemplate(custom ?? pickTemplate(i.tpl, i.lang, i.phone), i.vars);

  const opened = (i: QueueItem) => {
    setDone((d) => [...d, i.id]);
    if (i.isNew) {
      setUsed((n) => n + 1);
      setLastAt(Date.now());
    }
    startTransition(() => {
      markOpened(kind, i.id, i.phone, i.isNew);
    });
  };

  const back = () => {
    if (skipped.length) setSkipped((s) => s.slice(0, -1));
    else setDone((d) => d.slice(0, -1));
  };

  const saveTemplate = (v: string) => {
    localStorage.setItem(tplKey, v);
    setCustom(v);
    setEditing(false);
  };
  const resetTemplate = () => {
    localStorage.removeItem(tplKey);
    setCustom(null);
    setEditing(false);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span>
            <b>{done.length}</b> khole · <b>{queue.length}</b> baaki
          </span>
          <span className={cn("text-muted-foreground", used >= safety.limit && "font-semibold text-red-600")}>
            Naye numbers aaj: {used}/{safety.limit}
          </span>
        </div>
        {items.length > 0 && (
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-[#25D366] transition-all"
              style={{ width: `${Math.round(((items.length - queue.length) / items.length) * 100)}%` }}
            />
          </div>
        )}

        {paused ? (
          <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-800 dark:text-red-200">
            ⛔ Ye naya number hai (pehle kabhi chat nahi hui). Naye numbers ko message {fmtUntil(safety.pausedUntil)} tak band hai. Skip karke purani chat wale bhejo.
          </p>
        ) : limitHit ? (
          <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
            ✋ Naye numbers ki aaj ki limit ({safety.limit}) poori. Purani chat wale bhej sakte ho, naye kal.
          </p>
        ) : null}

        {current ? (
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-lg font-semibold tabular-nums">+{current.phone.replace(/^91/, "91 ")}</p>
                {current.name && <p className="text-sm font-medium">{current.name}</p>}
                <p className="mt-0.5 text-xs text-muted-foreground">{current.info}</p>
              </div>
              <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                {items.length - queue.length + 1}/{items.length}
              </span>
            </div>

            <div className="mt-4 whitespace-pre-wrap rounded-xl bg-[#e7ffdb] p-3 text-[14px] leading-relaxed text-[#111b21] dark:bg-[#005c4b] dark:text-white">
              {message(current)}
            </div>

            {blocked ? (
              <Button variant="outline" size="lg" className="mt-4 h-14 w-full text-base" disabled>
                {paused ? (
                  <><Ban className="h-5 w-5" /> Abhi band hai</>
                ) : limitHit ? (
                  <><Ban className="h-5 w-5" /> Aaj ki limit poori</>
                ) : (
                  <><Timer className="h-5 w-5" /> Agla {fmtWait(wait)} me</>
                )}
              </Button>
            ) : (
              <Button asChild variant="whatsapp" size="lg" className="mt-4 h-14 w-full text-base">
                <a
                  href={waUrl(current.phone, message(current))}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => {
                    opened(current);
                    openWhatsAppOnClick(e, waUrl(current.phone, message(current)));
                  }}
                >
                  <MessageCircle className="h-5 w-5" /> WhatsApp kholo
                </a>
              </Button>
            )}
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {wait > 0 && !paused && !limitHit
                ? `Naye number ke beech ${safety.gapSeconds / 60} min ka gap, taaki WhatsApp number restrict na kare.`
                : "Chat khulegi → Send dabao → yahan wapas aao, agla tayyar hoga."}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3">
              <Button variant="outline" size="sm" className="h-10" onClick={back} disabled={!done.length && !skipped.length}>
                <Undo2 className="h-4 w-4" /> Pichhla
              </Button>
              <Button variant="outline" size="sm" className="h-10" onClick={() => setSkipped((s) => [...s, current.id])}>
                <SkipForward className="h-4 w-4" /> Skip
              </Button>
              {kind === "leads" || kind === "followup" ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 text-red-600 dark:text-red-400"
                  onClick={() => {
                    setSkipped((s) => [...s, current.id]);
                    startTransition(() => {
                      dropLead(current.id);
                    });
                  }}
                >
                  <UserX className="h-4 w-4" /> Hatao
                </Button>
              ) : (
                <span />
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <PartyPopper className="mx-auto h-8 w-8 text-brand-300" />
            <p className="mt-2 font-semibold">{items.length ? "Is list ke sab message ho gaye 🎉" : "Is list me abhi koi nahi."}</p>
            {skipped.length > 0 && (
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setSkipped([])}>
                Skip kiye hue {skipped.length} wapas lao
              </Button>
            )}
          </div>
        )}

        {queue.length > 1 && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="mb-2 text-sm font-semibold">Aage ki line</p>
            <ul className="divide-y divide-border text-sm">
              {queue.slice(1, 6).map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 py-2">
                  <span className="font-mono tabular-nums">+{i.phone.replace(/^91/, "91 ")}</span>
                  <span className="truncate text-xs text-muted-foreground">{i.info.split(" · ")[0]}</span>
                </li>
              ))}
            </ul>
            {queue.length > 6 && <p className="mt-1 text-xs text-muted-foreground">+ {queue.length - 6} aur</p>}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">✍️ Message ka text</p>
            {!editing && (
              <button onClick={() => setEditing(true)} className="flex items-center gap-1 text-xs font-medium text-brand-200">
                <Pencil className="h-3.5 w-3.5" /> Badlo
              </button>
            )}
          </div>
          {editing ? (
            <TemplateEditor initial={custom ?? pickTemplate(current?.tpl ?? kind, "H", current?.phone ?? "")} onSave={saveTemplate} onReset={resetTemplate} />
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              {custom
                ? "⚠️ Aapka apna text sab ko same ja raha hai. Sab ko ek jaisa text bhejne par WhatsApp ise spam samajh sakta hai. \"Default wapas\" se alag-alag text chalenge."
                : "Har list ke 3 alag text bari-bari se jaate hai, customer ki language me. Naye leads ke pehle message me link nahi hota."}
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="mb-1 font-semibold text-foreground">Kaise kaam karta hai</p>
          <ol className="list-decimal space-y-0.5 pl-4">
            <li>&quot;WhatsApp kholo&quot; dabao, us number ki chat khulegi.</li>
            <li>Message pehle se type hoga, aap Send dabao.</li>
            <li>Browser par wapas aao, agla number ready hai.</li>
          </ol>
          <p className="mt-2">Jisko khola, wo lead &quot;Baat hui&quot; me chali jaati hai, dobara line me nahi aayegi.</p>
          <p className="mt-2">
            Naye numbers (website wale, jinhone kabhi reply nahi kiya): din me 15, beech me 2 min ka gap. Purani chats aur customers par koi
            timer nahi.
          </p>
        </div>
      </div>
    </div>
  );
}

function TemplateEditor({ initial, onSave, onReset }: { initial: string; onSave: (v: string) => void; onReset: () => void }) {
  const [v, setV] = useState(initial);
  return (
    <div className="mt-2 space-y-2">
      <textarea
        value={v}
        onChange={(e) => setV(e.target.value)}
        rows={8}
        className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-brand-500/40"
      />
      <div className="flex flex-wrap gap-1">
        {PLACEHOLDERS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setV((x) => x + p)}
            className={cn("rounded-md border border-border px-1.5 py-0.5 font-mono text-[11px] hover:bg-muted")}
          >
            {p}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">{"{naam}"} = naam, {"{chahiye}"} = jo dekha, {"{plan}"}/{"{date}"} = plan aur expiry, {"{code}"} = WELCOME10, {"{group}"} = group link</p>
      <div className="flex gap-2">
        <Button size="sm" className="h-9" onClick={() => onSave(v)} disabled={!v.trim()}>
          Save
        </Button>
        <Button size="sm" variant="outline" className="h-9" onClick={onReset}>
          Default wapas
        </Button>
      </div>
    </div>
  );
}
