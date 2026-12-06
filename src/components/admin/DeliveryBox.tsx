"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { WaLink } from "./WaLink";

/** Editable message + one tap to open the customer's WhatsApp chat with the text typed in. */
export function DeliveryBox({ phone, initial, refId }: { phone: string; initial: string; refId?: string }) {
  const [text, setText] = useState(initial);
  const [copied, setCopied] = useState(false);
  const href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  return (
    <div className="space-y-3">
      <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-[280px] font-mono text-sm" />
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        <Button asChild variant="whatsapp" size="lg" className="h-12 text-base">
          <WaLink href={href} kind="delivery" phone={phone} refId={refId}>💬 WhatsApp me kholo (aap Send dabao)</WaLink>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12"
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
