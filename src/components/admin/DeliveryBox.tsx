"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** Editable message + one tap to open the customer's WhatsApp chat with the text typed in. */
export function DeliveryBox({ phone, initial }: { phone: string; initial: string }) {
  const [text, setText] = useState(initial);
  const [copied, setCopied] = useState(false);
  const href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  return (
    <div className="space-y-3">
      <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-[260px] font-mono text-sm" />
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <a href={href} target="_blank" rel="noreferrer">💬 WhatsApp me kholo (aap Send dabao)</a>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "✅ Copy ho gaya" : "📋 Copy"}
        </Button>
      </div>
    </div>
  );
}
