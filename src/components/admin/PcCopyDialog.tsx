"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { COPY_EVENT } from "@/lib/wa-open";

/** Copies text; falls back to a hidden textarea when the page is not on https/localhost (e.g. opened by LAN IP). */
async function copyText(t: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(t);
      return true;
    }
  } catch {
    /* fall through */
  }
  const ta = document.createElement("textarea");
  ta.value = t;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  return ok;
}

/** "+91 98765 43210" style, which WhatsApp Web's New chat search understands. */
function prettyPhone(d: string) {
  if (d.startsWith("91") && d.length === 12) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return `+${d}`;
}

/**
 * PC mode: instead of opening WhatsApp, shows the number and message with one-click copy buttons,
 * to paste into WhatsApp Web (New chat → paste number → Enter → paste message → Enter).
 * Keys: N = copy number, M = copy message, Esc = close.
 */
export function PcCopyDialog() {
  const [chat, setChat] = useState<{ phone: string; text: string } | null>(null);
  const [copied, setCopied] = useState<"" | "num" | "msg">("");

  useEffect(() => {
    const on = (e: Event) => {
      setChat((e as CustomEvent<{ phone: string; text: string }>).detail);
      setCopied("");
    };
    window.addEventListener(COPY_EVENT, on);
    return () => window.removeEventListener(COPY_EVENT, on);
  }, []);

  const copy = useCallback(
    async (what: "num" | "msg") => {
      if (!chat) return;
      if (await copyText(what === "num" ? `+${chat.phone}` : chat.text)) setCopied(what);
    },
    [chat]
  );

  useEffect(() => {
    if (!chat) return;
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key === "Escape") setChat(null);
      else if (e.key.toLowerCase() === "n") void copy("num");
      else if (e.key.toLowerCase() === "m") void copy("msg");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [chat, copy]);

  // Copy the number straight away: one click on the list = number ready to paste.
  useEffect(() => {
    if (chat) void copy("num");
  }, [chat]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!chat) return null;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setChat(null)}>
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">WhatsApp Web ke liye copy karo</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{prettyPhone(chat.phone)}</p>
          </div>
          <button onClick={() => setChat(null)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label="Band karo">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => copy("num")}
            className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${copied === "num" ? "bg-emerald-600 text-white" : "bg-brand-600 text-white hover:bg-brand-500"}`}
          >
            {copied === "num" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} 1. Number copy {copied === "num" && "✓"}
          </button>
          <button
            onClick={() => copy("msg")}
            disabled={!chat.text}
            className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold transition disabled:opacity-40 ${copied === "msg" ? "bg-emerald-600 text-white" : "bg-sun-500 text-ink hover:bg-sun-400"}`}
          >
            {copied === "msg" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} 2. Message copy {copied === "msg" && "✓"}
          </button>
        </div>

        {chat.text && (
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-muted p-3 font-sans text-sm">{chat.text}</pre>
        )}

        <ol className="list-decimal space-y-0.5 pl-5 text-xs text-muted-foreground">
          <li>WhatsApp Web me ✏️ New chat dabao, Ctrl+V (number), Enter.</li>
          <li>Upar &quot;2. Message copy&quot; dabao (ya M), chat me Ctrl+V, Enter.</li>
          <li>Keyboard: N = number, M = message, Esc = band.</li>
        </ol>
        <p className="text-xs text-muted-foreground">
          Number search me nahi aa raha?{" "}
          <a
            href={`https://web.whatsapp.com/send?phone=${chat.phone}&text=${encodeURIComponent(chat.text)}`}
            target="tetra-whatsapp"
            className="font-medium text-brand-300 underline"
          >
            WhatsApp Web me kholo
          </a>{" "}
          (har baar wahi ek tab use hoga, naya nahi).
        </p>
      </div>
    </div>
  );
}
