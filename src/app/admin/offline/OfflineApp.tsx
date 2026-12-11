"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, MessageCircle, RefreshCw, RotateCcw, WifiOff, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fillTemplate, pickTemplate, type QueueItem, type QueueKind } from "@/app/admin/(panel)/send/types";
import type { KaamItem, KaamList } from "@/lib/kaam";
import { isAndroid, isPc, showCopyBox, waAppUrl, waMeUrl } from "@/lib/wa-open";
import { PcCopyDialog } from "@/components/admin/PcCopyDialog";

/** Snapshot the phone keeps, so the page works with no internet and no Wi-Fi. */
interface Snapshot {
  at: number;
  kaam: KaamList;
  lists: Record<Exclude<QueueKind, never>, QueueItem[]>;
}

type OutEvent =
  | { t: "open"; kind: QueueKind; id: string; phone: string; at: number }
  | { t: "kaam-open"; id: string; phone: string; at: number }
  | { t: "kaam-done"; id: string; done: boolean; at: number };

const DATA_KEY = "tetra-offline-data";
const OUTBOX_KEY = "tetra-offline-outbox";
const SENT_KEY = "tetra-offline-sent"; // queue items opened on the phone, hidden until the next fresh list
const CACHE = "tetra-offline-v1";

type TabKey = "kaam" | QueueKind;
const TABS: { key: TabKey; label: string }[] = [
  { key: "kaam", label: "📋 Kaam" },
  { key: "renew", label: "⏰ Renewal" },
  { key: "expired", label: "⌛ Expire" },
  { key: "followup", label: "🔁 Follow-up" },
  { key: "leads", label: "💬 Chat leads" },
  { key: "winback", label: "💤 Purane" },
];

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
const save = (key: string, v: unknown) => localStorage.setItem(key, JSON.stringify(v));

function fmtTime(ms: number) {
  return new Date(ms).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/** Order on the Kaam tab: first batch, second batch, tomorrow, done. */
function rank(i: KaamItem) {
  return i.done ? 4 : i.when === "kal" ? 3 : i.when === "win" ? 2 : i.when === "next" ? 1 : 0;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 5000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: c.signal, cache: "no-store" });
  } finally {
    clearTimeout(t);
  }
}

/** Opens the chat in WhatsApp Business with the text typed in. Works offline on Android. */
function openChat(phone: string, text: string) {
  if (isAndroid()) window.location.href = waAppUrl(phone, text);
  else if (isPc()) showCopyBox(phone, text);
  else window.open(waMeUrl(phone, text), "_blank", "noreferrer");
}

/** Saves this page and its files on the phone, so it opens again with no connection. */
async function cacheThisPage() {
  if (!("caches" in window) || !window.isSecureContext) return;
  const urls = new Set<string>([location.pathname]);
  for (const e of performance.getEntriesByType("resource")) {
    const u = new URL(e.name);
    if (u.origin === location.origin && u.pathname.startsWith("/_next/")) urls.add(u.pathname + u.search);
  }
  const cache = await caches.open(CACHE);
  await Promise.all([...urls].map((u) => cache.add(u).catch(() => {})));
}

export function OfflineApp() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [outbox, setOutbox] = useState<OutEvent[]>([]);
  const [sent, setSent] = useState<string[]>([]);
  const [tab, setTab] = useState<TabKey>("kaam");
  const [reach, setReach] = useState<"checking" | "yes" | "no">("checking");
  const [busy, setBusy] = useState(false);
  const [secure, setSecure] = useState(true);
  const [custom, setCustom] = useState<Record<string, string | null>>({});

  // Read what the phone saved last time.
  useEffect(() => {
    setData(load<Snapshot | null>(DATA_KEY, null));
    setOutbox(load<OutEvent[]>(OUTBOX_KEY, []));
    setSent(load<string[]>(SENT_KEY, []));
    setSecure(window.isSecureContext);
    const c: Record<string, string | null> = {};
    for (const t of TABS) if (t.key !== "kaam") c[t.key] = localStorage.getItem(`tetra-tpl-${t.key}`);
    setCustom(c);
    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker.register("/offline-sw.js", { scope: "/admin/offline" }).catch(() => {});
    }
  }, []);

  const pushEvent = useCallback((e: OutEvent) => {
    setOutbox((o) => {
      const n = [...o, e];
      save(OUTBOX_KEY, n);
      return n;
    });
  }, []);

  /** Sends offline taps to the Mac, then gets fresh lists. Quietly does nothing with no connection. */
  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      const pending = load<OutEvent[]>(OUTBOX_KEY, []);
      if (pending.length) {
        const r = await fetchWithTimeout("/admin/offline/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ events: pending }),
        }, 60000);
        if (!r.ok) throw new Error("sync failed");
        // Keep only taps made while this request was running.
        const now = load<OutEvent[]>(OUTBOX_KEY, []);
        const left = now.slice(pending.length);
        save(OUTBOX_KEY, left);
        setOutbox(left);
        if (left.length) return;
      }
      const r = await fetchWithTimeout("/admin/offline/data", {}, 20000);
      if (!r.ok) throw new Error("data failed");
      const snap = (await r.json()) as Snapshot;
      save(DATA_KEY, snap);
      setData(snap);
      if (load<OutEvent[]>(OUTBOX_KEY, []).length === 0) {
        save(SENT_KEY, []);
        setSent([]);
      }
      setReach("yes");
      void cacheThisPage();
    } catch {
      setReach("no");
    } finally {
      setBusy(false);
    }
  }, []);

  // Try on open, when the phone comes back online, and every minute.
  useEffect(() => {
    void refresh();
    const on = () => void refresh();
    window.addEventListener("online", on);
    const t = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60000);
    return () => {
      window.removeEventListener("online", on);
      clearInterval(t);
    };
  }, [refresh]);

  const message = (kind: QueueKind, i: QueueItem) => fillTemplate(custom[kind] ?? pickTemplate(i.tpl, i.lang, i.phone), i.vars);

  const openQueue = (kind: QueueKind, i: QueueItem) => {
    const key = `${kind}:${i.id}`;
    setSent((s) => {
      const n = [...s, key];
      save(SENT_KEY, n);
      return n;
    });
    pushEvent({ t: "open", kind, id: i.id, phone: i.phone, at: Date.now() });
    openChat(i.phone, message(kind, i));
  };

  const undoQueue = (kind: QueueKind, id: string) => {
    const key = `${kind}:${id}`;
    setSent((s) => {
      const n = s.filter((x) => x !== key);
      save(SENT_KEY, n);
      return n;
    });
    // Drop the tap if it has not reached the Mac yet.
    setOutbox((o) => {
      const idx = o.map((e) => e.t === "open" && e.kind === kind && e.id === id).lastIndexOf(true);
      const n = idx >= 0 ? o.filter((_, j) => j !== idx) : o;
      save(OUTBOX_KEY, n);
      return n;
    });
  };

  const setKaamDone = (item: KaamItem, done: boolean) => {
    setData((d) => {
      if (!d) return d;
      const n: Snapshot = { ...d, kaam: { ...d.kaam, items: d.kaam.items.map((x) => (x.id === item.id ? { ...x, done } : x)) } };
      save(DATA_KEY, n);
      return n;
    });
    pushEvent({ t: "kaam-done", id: item.id, done, at: Date.now() });
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    if (!data) return c;
    c.kaam = data.kaam.items.filter((i) => !i.done).length;
    for (const t of TABS) if (t.key !== "kaam") c[t.key] = (data.lists[t.key] ?? []).filter((i) => !sent.includes(`${t.key}:${i.id}`)).length;
    return c;
  }, [data, sent]);

  return (
    <div className="mx-auto min-h-[100dvh] max-w-2xl space-y-4 bg-background px-4 pb-10 pt-4">
      <PcCopyDialog />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold">📴 Tetra Offline</h1>
          <p className="text-xs text-muted-foreground">
            {data ? <>List: {fmtTime(data.at)}</> : "Abhi list nahi aayi"}
            {outbox.length > 0 && <> · {outbox.length} kaam Mac par bhejna baaki</>}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={busy}>
          <RefreshCw className={cn("h-4 w-4", busy && "animate-spin")} /> Update
        </Button>
      </div>

      <div
        className={cn(
          "flex items-center gap-2 rounded-xl px-3 py-2 text-xs",
          reach === "yes" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-800 dark:text-amber-200"
        )}
      >
        {reach === "yes" ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
        {reach === "yes"
          ? "Mac se juda hai, sab save ho raha hai."
          : reach === "no"
            ? "Mac se juda nahi. Koi baat nahi, sab kaam phone par save ho raha hai. Ghar ke Wi-Fi par aate hi apne aap Mac par chala jayega."
            : "Mac check ho raha hai…"}
      </div>

      {!secure && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed">
          <b>Ek baar ki setting:</b> bina Wi-Fi ke ye page dobara khulne ke liye Chrome me ye karo:
          <br />1. Chrome me <b>chrome://flags</b> kholo
          <br />2. Search: <b>Insecure origins treated as secure</b>
          <br />3. Box me likho: <b>{typeof location !== "undefined" ? location.origin : ""}</b>, Enabled karo, Relaunch dabao
          <br />Tab tak: is tab ko band mat karna, list phone par save hai.
        </div>
      )}

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium",
              t.key === tab ? "border-transparent bg-foreground text-background" : "border-border bg-card"
            )}
          >
            {t.label} <span className="opacity-60">{counts[t.key] ?? 0}</span>
          </button>
        ))}
      </div>

      {!data && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Pehli baar ghar ke Wi-Fi par (Mac chalu ho) ye page kholo. List phone par save ho jayegi, phir bina net ke bhi chalegi.
        </div>
      )}

      {data && tab === "kaam" && (
        <div className="space-y-3">
          {[...data.kaam.items]
            // Open first-batch items first, then the second batch, then tomorrow's, then the ones already done.
            .sort((a, b) => rank(a) - rank(b))
            .map((item) => (
              <div key={item.id} className={cn("rounded-2xl border border-border bg-card p-4", item.done && "opacity-50")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono font-semibold tabular-nums">+{item.phone}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.service} · last msg {item.last}
                      {item.when === "kal" && !item.done && <b className="text-sky-600"> · 🌅 Kal subah</b>}
                      {item.when === "next" && !item.done && <b className="text-violet-600"> · ⏭️ Doosra batch</b>}
                      {item.when === "win" && !item.done && <b className="text-emerald-600"> · 💸 Purane customer</b>}
                    </p>
                  </div>
                  {!item.done && (
                    <Button
                      variant="whatsapp"
                      size="sm"
                      className="h-10 shrink-0"
                      onClick={() => {
                        pushEvent({ t: "kaam-open", id: item.id, phone: item.phone, at: Date.now() });
                        openChat(item.phone, item.msg);
                      }}
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </Button>
                  )}
                </div>
                <p className="mt-2 text-sm">
                  <span className="text-muted-foreground">Unhone kaha:</span> {item.issue}
                </p>
                <p className="mt-2 whitespace-pre-line rounded-xl bg-muted/60 p-3 text-sm">{item.msg}</p>
                <div className="mt-3 flex justify-end">
                  <Button variant="outline" size="sm" onClick={() => setKaamDone(item, !item.done)}>
                    {item.done ? (
                      <>
                        <RotateCcw className="h-4 w-4" /> Wapas list me
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Ho gaya
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          {data.kaam.items.length === 0 && <p className="text-center text-sm text-muted-foreground">Abhi koi kaam nahi.</p>}
        </div>
      )}

      {data && tab !== "kaam" && (
        <QueueList
          kind={tab}
          items={data.lists[tab] ?? []}
          sent={sent}
          message={(i) => message(tab, i)}
          onOpen={(i) => openQueue(tab, i)}
          onUndo={(id) => undoQueue(tab, id)}
        />
      )}
    </div>
  );
}

function QueueList({
  kind,
  items,
  sent,
  message,
  onOpen,
  onUndo,
}: {
  kind: QueueKind;
  items: QueueItem[];
  sent: string[];
  message: (i: QueueItem) => string;
  onOpen: (i: QueueItem) => void;
  onUndo: (id: string) => void;
}) {
  const left = items.filter((i) => !sent.includes(`${kind}:${i.id}`));
  const done = items.filter((i) => sent.includes(`${kind}:${i.id}`));
  if (items.length === 0) return <p className="text-center text-sm text-muted-foreground">Is list me abhi koi nahi.</p>;
  return (
    <div className="space-y-3">
      {left.map((i) => (
        <div key={i.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono font-semibold tabular-nums">+{i.phone}</p>
              {i.name && <p className="text-sm">{i.name}</p>}
              <p className="text-[11px] text-muted-foreground">{i.info}</p>
            </div>
            <Button variant="whatsapp" size="sm" className="h-10 shrink-0" onClick={() => onOpen(i)}>
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </Button>
          </div>
          <p className="mt-2 line-clamp-4 whitespace-pre-line rounded-xl bg-muted/60 p-3 text-sm">{message(i)}</p>
        </div>
      ))}
      {left.length === 0 && <p className="text-center text-sm text-muted-foreground">🎉 Is list ke sab ho gaye.</p>}
      {done.length > 0 && (
        <details className="rounded-2xl border border-border bg-card p-3 text-sm">
          <summary className="cursor-pointer text-muted-foreground">Khole gaye ({done.length})</summary>
          <div className="mt-2 space-y-1.5">
            {done.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums">+{i.phone}</span>
                <Button variant="ghost" size="sm" onClick={() => onUndo(i.id)}>
                  <RotateCcw className="h-3.5 w-3.5" /> Wapas
                </Button>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
