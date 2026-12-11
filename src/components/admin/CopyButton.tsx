"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** One-click copy (works on localhost/https, and falls back for LAN addresses). */
export function CopyButton({ text, label = "Copy", className = "" }: { text: string; label?: string; className?: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    } catch {
      /* ignore */
    }
  };
  return (
    <button type="button" onClick={copy} className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted ${className}`}>
      {ok ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />} {ok ? "Copied" : label}
    </button>
  );
}
