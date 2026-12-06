"use client";

import type { ReactNode } from "react";
import { logWhatsApp } from "@/app/admin/log-actions";

/** A wa.me link that also records the opened chat on the Logs page. The admin still presses Send. */
export function WaLink({
  href,
  kind,
  phone,
  refId,
  className,
  children,
}: {
  href: string;
  kind: "lead-manual" | "renew-manual" | "delivery" | "sale";
  phone: string;
  refId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      onClick={() => {
        void logWhatsApp(kind, phone, refId);
      }}
    >
      {children}
    </a>
  );
}
