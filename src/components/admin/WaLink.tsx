"use client";

import type { ReactNode } from "react";
import { logWhatsApp } from "@/app/admin/log-actions";
import { openWhatsAppOnClick } from "@/lib/wa-open";

/** A wa.me link that also records the opened chat on the Logs page. The admin still presses Send. */
export function WaLink({
  href,
  kind,
  phone,
  refId,
  className,
  disabled,
  children,
}: {
  href: string;
  kind: "lead-manual" | "new-lead" | "renew-manual" | "delivery" | "sale" | "kaam" | "group";
  phone: string;
  refId?: string;
  className?: string;
  /** WhatsApp restriction is on: show the button but don't open the chat. */
  disabled?: boolean;
  children: ReactNode;
}) {
  if (disabled) {
    return (
      <span className={className} aria-disabled title="WhatsApp restriction: abhi naye chats band hai" style={{ opacity: 0.45, pointerEvents: "none" }}>
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      onClick={(e) => {
        void logWhatsApp(kind, phone, refId);
        openWhatsAppOnClick(e, href);
      }}
    >
      {children}
    </a>
  );
}
